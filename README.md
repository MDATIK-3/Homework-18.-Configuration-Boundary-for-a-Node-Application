# Config Audit API

A small Node.js + Express API that demonstrates a **production-ready configuration boundary**: validated environment variables, normalized runtime config, safe diagnostics, and no direct `process.env` access outside the config module.

## Installation

```bash
npm install
```

## Running the App

### With `.env` file (recommended for local development)

```bash
npm run dev
```

This uses Node's native `--env-file=.env` flag to load environment variables.

### Without `.env` file (variables set in environment)

```bash
npm start
```

### With Docker

```bash
docker build -t config-audit-api .
docker run -p 3000:3000 \
  -e NODE_ENV=production \
  -e PORT=3000 \
  -e LOG_LEVEL=info \
  -e DATABASE_URL=postgres://user:pass@db:5432/mydb \
  -e JWT_SECRET=a-very-long-secret-key-that-is-at-least-32-characters-long \
  -e REQUEST_TIMEOUT_MS=5000 \
  -e RATE_LIMIT_ENABLED=true \
  -e RATE_LIMIT_MAX=100 \
  -e PUBLIC_APP_NAME="Config Audit API" \
  -e PUBLIC_FEATURE_FLAGS=dark-mode,beta-dashboard \
  config-audit-api
```

## Running Tests

```bash
npm test
```

## Checking `.env.example` Completeness

```bash
npm run check-env
```

## API Endpoints

| Endpoint | Description |
|---|---|
| `GET /health` | Status, environment, and app name |
![/health output](image.png)
| `GET /config-preview` | Redacted, safe configuration preview |
![alt text](image-1.png)
| `GET /feature-flags` | Enabled public feature flags |
![alt text](image-2.png)
| `GET /timeout-demo` | Configured request timeout and its type |
![alt text](image-3.png)

## What Happens with Invalid Configuration

The application **fails fast** during startup if any required configuration is invalid. Examples:

- **Invalid port** (e.g., `PORT=abc`) — the app stops with a validation error.
![alt text](image-4.png)
- **Invalid database URL** (e.g., `DATABASE_URL=not-a-url`) — the app stops.
![alt text](image-5.png)
- **JWT secret too short** (e.g., `JWT_SECRET=short`) — the app stops.
![alt text](image-6.png)
- **Missing required variables** — the app stops with a list of all validation errors.



![alt text](image-7.png)
```
Configuration validation failed:
  - PORT: Expected number, received nan
  - DATABASE_URL: DATABASE_URL must be a valid URL
```

## Why Raw `process.env` Access Is Restricted

Direct `process.env` access is restricted to the config module (`src/config.js`) for several reasons:

1. **Single source of truth** — all environment variable reading, validation, and transformation happens in one place. Business modules never touch raw strings from the environment.

2. **Fail-fast validation** — invalid or missing configuration is caught at startup, not at the moment a request hits an unvalidated variable deep in the application.

3. **Type safety** — `process.env` values are always strings. The config module parses them into proper types (numbers, booleans, arrays) so the rest of the app works with correct types.

4. **Security** — the config module provides a redacted preview function. There is no risk of accidentally logging or returning raw secrets because business code never has direct access to the environment.

5. **Testability** — the `buildConfig` function accepts an env object parameter, making it easy to test with different configurations without modifying `process.env`.

## Configuration Decisions

- **Zod** was chosen for validation because it provides schema-based parsing with type coercion, clear error messages, and a composable API.
- **Object.freeze** is used recursively on the config object to prevent accidental mutation after startup.
- **Redaction** masks `DATABASE_URL` passwords and replaces `JWT_SECRET` entirely with `****` so `GET /config-preview` is safe to display publicly.
- **Domain grouping** (server, database, security, features, logging, public) keeps config organized and makes it clear which part of the system each value belongs to.
