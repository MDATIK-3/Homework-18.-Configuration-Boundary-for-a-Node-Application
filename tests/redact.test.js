const { buildConfig, getRedactedPreview } = require("../src/config-builder");

const validEnv = {
  NODE_ENV: "production",
  PORT: "8080",
  LOG_LEVEL: "warn",
  DATABASE_URL: "postgres://admin:supersecret@db.example.com:5432/prod",
  JWT_SECRET: "a-very-long-secret-key-that-is-at-least-32-characters-long",
  REQUEST_TIMEOUT_MS: "10000",
  RATE_LIMIT_ENABLED: "true",
  RATE_LIMIT_MAX: "50",
  PUBLIC_APP_NAME: "Prod App",
  PUBLIC_FEATURE_FLAGS: "dark-mode,beta",
};

describe("getRedactedPreview", () => {
  const originalExit = process.exit;

  beforeEach(() => {
    process.exit = jest.fn();
  });

  afterAll(() => {
    process.exit = originalExit;
  });

  test("redacts JWT_SECRET", () => {
    const config = buildConfig(validEnv);
    const preview = getRedactedPreview(config);
    expect(preview.security.jwtSecret).toBe("****");
  });

  test("redacts DATABASE_URL password", () => {
    const config = buildConfig(validEnv);
    const preview = getRedactedPreview(config);
    expect(preview.database.url).not.toContain("supersecret");
    expect(preview.database.url).toContain("****");
  });

  test("preserves non-sensitive values", () => {
    const config = buildConfig(validEnv);
    const preview = getRedactedPreview(config);
    expect(preview.server.port).toBe(8080);
    expect(preview.server.env).toBe("production");
    expect(preview.public.appName).toBe("Prod App");
    expect(preview.features.flags).toEqual(["dark-mode", "beta"]);
  });
});
