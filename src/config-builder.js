const { z } = require("zod");

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  PORT: z.coerce.number().int().min(1).max(65535),
  LOG_LEVEL: z
    .enum(["debug", "info", "warn", "error"])
    .default("info"),
  DATABASE_URL: z.string().url("DATABASE_URL must be a valid URL"),
  JWT_SECRET: z
    .string()
    .min(32, "JWT_SECRET must be at least 32 characters"),
  REQUEST_TIMEOUT_MS: z.coerce.number().int().positive().default(5000),
  RATE_LIMIT_ENABLED: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .default("false"),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(100),
  PUBLIC_APP_NAME: z.string().min(1, "PUBLIC_APP_NAME is required"),
  PUBLIC_FEATURE_FLAGS: z
    .string()
    .default("")
    .transform((v) => (v ? v.split(",").map((f) => f.trim()) : [])),
});

function buildConfig(env = process.env) {
  const result = envSchema.safeParse(env);

  if (!result.success) {
    const formatted = result.error.issues
      .map((i) => `  - ${i.path.join(".")}: ${i.message}`)
      .join("\n");
    console.error(`\nConfiguration validation failed:\n${formatted}\n`);
    process.exit(1);
    return undefined;
  }

  const parsed = result.data;

  return Object.freeze({
    server: Object.freeze({
      port: parsed.PORT,
      env: parsed.NODE_ENV,
      requestTimeoutMs: parsed.REQUEST_TIMEOUT_MS,
    }),
    database: Object.freeze({
      url: parsed.DATABASE_URL,
    }),
    security: Object.freeze({
      jwtSecret: parsed.JWT_SECRET,
      rateLimitEnabled: parsed.RATE_LIMIT_ENABLED,
      rateLimitMax: parsed.RATE_LIMIT_MAX,
    }),
    logging: Object.freeze({
      level: parsed.LOG_LEVEL,
    }),
    features: Object.freeze({
      flags: Object.freeze([...parsed.PUBLIC_FEATURE_FLAGS]),
    }),
    public: Object.freeze({
      appName: parsed.PUBLIC_APP_NAME,
    }),
  });
}

function redactUrl(url) {
  try {
    const parsed = new URL(url);
    if (parsed.password) {
      parsed.password = "****";
    }
    return parsed.toString();
  } catch {
    return "****";
  }
}

function getRedactedPreview(config) {
  return {
    server: { ...config.server },
    database: {
      url: redactUrl(config.database.url),
    },
    security: {
      jwtSecret: "****",
      rateLimitEnabled: config.security.rateLimitEnabled,
      rateLimitMax: config.security.rateLimitMax,
    },
    logging: { ...config.logging },
    features: { ...config.features },
    public: { ...config.public },
  };
}

function getStartupSummary(config) {
  const preview = getRedactedPreview(config);
  return [
    `  Environment : ${preview.server.env}`,
    `  Port        : ${preview.server.port}`,
    `  Log Level   : ${preview.logging.level}`,
    `  Database    : ${preview.database.url}`,
    `  Rate Limit  : ${preview.security.rateLimitEnabled ? `enabled (max ${preview.security.rateLimitMax})` : "disabled"}`,
    `  Timeout     : ${preview.server.requestTimeoutMs}ms`,
    `  App Name    : ${preview.public.appName}`,
    `  Features    : ${preview.features.flags.join(", ") || "none"}`,
  ].join("\n");
}

module.exports = { buildConfig, getRedactedPreview, getStartupSummary };
