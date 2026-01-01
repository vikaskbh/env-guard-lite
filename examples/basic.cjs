const { env } = require("../src/index.cjs");

const config = env({
  PORT: { default: 3000, type: "number" },
  DEBUG: { default: false, type: "boolean" },
  DATABASE_URL: { required: true }
});

console.log(config);

