const fs = require("fs");
const path = require("path");
const { z } = require("zod");

const envSchema = z.object({
  NODE_ENV: z.string(),
  PORT: z.string(),
  LOG_LEVEL: z.string(),
  DATABASE_URL: z.string(),
  JWT_SECRET: z.string(),
  REQUEST_TIMEOUT_MS: z.string(),
  RATE_LIMIT_ENABLED: z.string(),
  RATE_LIMIT_MAX: z.string(),
  PUBLIC_APP_NAME: z.string(),
  PUBLIC_FEATURE_FLAGS: z.string(),
});

const envExamplePath = path.resolve(__dirname, "..", ".env.example");

if (!fs.existsSync(envExamplePath)) {
  console.error(".env.example not found");
  process.exit(1);
}

const lines = fs.readFileSync(envExamplePath, "utf-8").split("\n");
const envObj = {};
for (const line of lines) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) continue;
  const eqIndex = trimmed.indexOf("=");
  if (eqIndex === -1) continue;
  envObj[trimmed.slice(0, eqIndex)] = trimmed.slice(eqIndex + 1);
}

const result = envSchema.safeParse(envObj);
if (!result.success) {
  const missing = result.error.issues.map((i) => i.path.join("."));
  console.error(`\n.env.example is missing keys: ${missing.join(", ")}\n`);
  process.exit(1);
}

const schemaKeys = Object.keys(envSchema.shape).sort();
const exampleKeys = Object.keys(envObj).sort();
const extraKeys = exampleKeys.filter((k) => !schemaKeys.includes(k));

if (extraKeys.length > 0) {
  console.warn(`\nExtra keys in .env.example not in schema: ${extraKeys.join(", ")}\n`);
}

console.log(".env.example is complete and matches the schema.");
