/**
 * CommonJS compatibility wrapper
 */

const { readFileSync, existsSync } = require("fs");
const { join } = require("path");

function loadEnvFile() {
  const envPath = join(process.cwd(), ".env");
  if (!existsSync(envPath)) {
    return;
  }

  try {
    const content = readFileSync(envPath, "utf-8");
    const lines = content.split(/\r?\n/);

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) {
        continue;
      }

      const match = trimmed.match(/^([^=]+)=(.*)$/);
      if (match) {
        const key = match[1].trim();
        let value = match[2].trim();

        if (
          (value.startsWith('"') && value.endsWith('"')) ||
          (value.startsWith("'") && value.endsWith("'"))
        ) {
          value = value.slice(1, -1);
        }

        if (process.env[key] === undefined) {
          process.env[key] = value;
        }
      }
    }
  } catch {
    // Silently ignore file read errors
  }
}

function castValue(value, type) {
  if (type === "string") {
    return value;
  }

  if (type === "number") {
    const num = Number(value);
    if (isNaN(num)) {
      throw new Error(`Invalid number: ${value}`);
    }
    return num;
  }

  if (type === "boolean") {
    const lower = value.toLowerCase().trim();
    if (lower === "true" || lower === "1" || lower === "yes") {
      return true;
    }
    if (lower === "false" || lower === "0" || lower === "no") {
      return false;
    }
    throw new Error(`Invalid boolean: ${value}`);
  }

  return value;
}

function env(schema) {
  loadEnvFile();

  const config = {};
  const errors = [];

  for (const [key, rules] of Object.entries(schema)) {
    const value = process.env[key];

    if (rules.required && (value === undefined || value === "")) {
      errors.push(`Missing required variable: ${key}`);
      continue;
    }

    if (value === undefined || value === "") {
      if (rules.default !== undefined) {
        config[key] = rules.default;
        continue;
      }
    }

    if (value !== undefined && value !== "") {
      try {
        if (rules.type) {
          config[key] = castValue(value, rules.type);
        } else {
          config[key] = value;
        }
      } catch (err) {
        errors.push(`${key}: ${err.message}`);
      }
    }
  }

  if (errors.length > 0) {
    throw new Error(`ENV ERROR\n${errors.join("\n")}`);
  }

  return config;
}

module.exports = { env };
