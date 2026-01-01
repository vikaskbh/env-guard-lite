# env-guard-lite

Minimal runtime validator for process.env that fails fast at application startup.

## Installation

```bash
npm install env-guard-lite
```

## Usage

```js
import { env } from "env-guard-lite";

const config = env({
  PORT: { default: 3000, type: "number" },
  DEBUG: { default: false, type: "boolean" },
  DATABASE_URL: { required: true }
});
```

The library automatically loads variables from a `.env` file in the current working directory if present. Variables already set in `process.env` take precedence.

## Example

Using a `.env` file:
```bash
# .env file
DATABASE_URL=postgres://localhost

node examples/basic.js
```

Or via environment variables:

Linux / macOS:
```bash
DATABASE_URL=postgres://localhost node examples/basic.js
```

Windows PowerShell:
```powershell
$env:DATABASE_URL="postgres://localhost"; node examples/basic.js
```

Expected success output:
```
{
  PORT: 3000,
  DEBUG: false,
  DATABASE_URL: "postgres://localhost"
}
```

Expected failure output:
```
ENV ERROR
Missing required variable: DATABASE_URL
```

## API

### env(schema)

Validates and extracts environment variables according to the provided schema.

**Parameters:**

- `schema` (Object): An object where keys are environment variable names and values are configuration objects.

**Schema Options:**

- `required` (boolean): If true, the variable must be present or an error is thrown.
- `default` (any): Default value to use if the variable is not set.
- `type` (string): Type to cast the value to. Options: `"string"`, `"number"`, `"boolean"`.

**Returns:**

An object containing the validated and typed environment variables.

**Throws:**

Error if validation fails, with a message in the format:
```
ENV ERROR
Missing required variable: VARIABLE_NAME
```

**Type Casting:**

- `string`: Returned as-is.
- `number`: Converted using `Number()`. Rejects `NaN`.
- `boolean`: Converts `"true"`, `"1"`, `"yes"` to `true` and `"false"`, `"0"`, `"no"` to `false`. Any other value throws an error.

## License

MIT

