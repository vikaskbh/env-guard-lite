/**
 * Minimal runtime validator for process.env
 */

import { readFileSync, existsSync } from "fs";
import { join } from "path";

/**
 * Loads .env file from current working directory
 */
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

        // Remove surrounding quotes if present
        if (
          (value.startsWith('"') && value.endsWith('"')) ||
          (value.startsWith("'") && value.endsWith("'"))
        ) {
          value = value.slice(1, -1);
        }

        // Only set if not already in process.env
        if (process.env[key] === undefined) {
          process.env[key] = value;
        }
      }
    }
  } catch {
    // Silently ignore file read errors
  }
}

/**
 * Casts a string value to the specified type
 * @param {string} value - The environment variable value
 * @param {string} type - The target type: "string" | "number" | "boolean"
 * @returns {string | number | boolean}
 * @throws {Error} If type casting fails
 */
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

/**
 * Validates and extracts environment variables
 * @param {Object} schema - Schema definition for environment variables
 * @returns {Object} Validated configuration object
 * @throws {Error} If validation fails
 */
export function env(schema) {
  loadEnvFile();

  const config = {};
  const errors = [];

  for (const [key, rules] of Object.entries(schema)) {
    const value = process.env[key];

    // Check if required variable is missing
    if (rules.required && (value === undefined || value === "")) {
      errors.push(`Missing required variable: ${key}`);
      continue;
    }

    // Use default if value is missing
    if (value === undefined || value === "") {
      if (rules.default !== undefined) {
        config[key] = rules.default;
        continue;
      }
    }

    // If we have a value, process it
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

