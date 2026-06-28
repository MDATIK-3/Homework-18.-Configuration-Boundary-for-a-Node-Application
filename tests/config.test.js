const { buildConfig } = require("../src/config-builder");

const validEnv = {
  NODE_ENV: "development",
  PORT: "3000",
  LOG_LEVEL: "info",
  DATABASE_URL: "postgres://user:pass@localhost:5432/db",
  JWT_SECRET: "a-very-long-secret-key-that-is-at-least-32-characters-long",
  REQUEST_TIMEOUT_MS: "5000",
  RATE_LIMIT_ENABLED: "true",
  RATE_LIMIT_MAX: "100",
  PUBLIC_APP_NAME: "Test App",
  PUBLIC_FEATURE_FLAGS: "flag-a,flag-b,flag-c",
};

describe("buildConfig", () => {
  const originalExit = process.exit;

  beforeEach(() => {
    process.exit = jest.fn();
  });

  afterAll(() => {
    process.exit = originalExit;
  });

  test("parses valid environment correctly", () => {
    const config = buildConfig(validEnv);
    expect(config.server.port).toBe(3000);
    expect(config.server.env).toBe("development");
    expect(config.server.requestTimeoutMs).toBe(5000);
    expect(config.database.url).toBe("postgres://user:pass@localhost:5432/db");
    expect(config.security.jwtSecret).toHaveLength(58);
    expect(config.security.rateLimitEnabled).toBe(true);
    expect(config.security.rateLimitMax).toBe(100);
    expect(config.logging.level).toBe("info");
    expect(config.features.flags).toEqual(["flag-a", "flag-b", "flag-c"]);
    expect(config.public.appName).toBe("Test App");
  });

  test("numeric values are numbers after parsing", () => {
    const config = buildConfig(validEnv);
    expect(typeof config.server.port).toBe("number");
    expect(typeof config.server.requestTimeoutMs).toBe("number");
    expect(typeof config.security.rateLimitMax).toBe("number");
  });

  test("boolean values are booleans after parsing", () => {
    const config = buildConfig(validEnv);
    expect(typeof config.security.rateLimitEnabled).toBe("boolean");
  });

  test("feature flags become an array", () => {
    const config = buildConfig(validEnv);
    expect(Array.isArray(config.features.flags)).toBe(true);
    expect(config.features.flags).toHaveLength(3);
  });

  test("empty feature flags become empty array", () => {
    const config = buildConfig({ ...validEnv, PUBLIC_FEATURE_FLAGS: "" });
    expect(config.features.flags).toEqual([]);
  });

  test("config object is frozen", () => {
    const config = buildConfig(validEnv);
    expect(Object.isFrozen(config)).toBe(true);
    expect(Object.isFrozen(config.server)).toBe(true);
    expect(Object.isFrozen(config.database)).toBe(true);
    expect(Object.isFrozen(config.security)).toBe(true);
  });

  test("exits on invalid port", () => {
    const result = buildConfig({ ...validEnv, PORT: "not-a-number" });
    expect(process.exit).toHaveBeenCalledWith(1);
    expect(result).toBeUndefined();
  });

  test("exits on invalid DATABASE_URL", () => {
    const result = buildConfig({ ...validEnv, DATABASE_URL: "not-a-url" });
    expect(process.exit).toHaveBeenCalledWith(1);
    expect(result).toBeUndefined();
  });

  test("exits on too short JWT_SECRET", () => {
    const result = buildConfig({ ...validEnv, JWT_SECRET: "short" });
    expect(process.exit).toHaveBeenCalledWith(1);
    expect(result).toBeUndefined();
  });

  test("exits on missing required fields", () => {
    const result = buildConfig({});
    expect(process.exit).toHaveBeenCalledWith(1);
    expect(result).toBeUndefined();
  });
});
