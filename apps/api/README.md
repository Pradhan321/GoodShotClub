# GoodShotClub API

The GoodShotClub API is the backend REST API for the GoodShotClub website and club management platform.

The application follows a modular monolith architecture designed to support booking management, customer management, memberships, payments, tournaments, reporting, and other club operations.

## Technology Stack

| Technology | Purpose                                    |
| ---------- | ------------------------------------------ |
| Node.js    | JavaScript runtime                         |
| TypeScript | Static type safety                         |
| Express    | REST API framework                         |
| Zod        | Runtime configuration and input validation |
| Helmet     | HTTP security headers                      |
| CORS       | Cross-origin resource sharing              |
| Pino       | Structured application logging             |
| Pino HTTP  | HTTP request logging                       |
| dotenv     | Environment configuration                  |
| tsx        | TypeScript execution during development    |
| ESLint     | Static code analysis                       |
| Prettier   | Code formatting                            |

## Prerequisites

- Node.js 24.x
- pnpm 10.10.0
- Git
- A configured root environment file

Install workspace dependencies from the repository root:

```bash
pnpm install --frozen-lockfile
```

Create the root `.env` file using `.env.example` as the configuration template.

Never commit the actual `.env` file or production credentials.

## Development Commands

Run the following commands from the repository root.

| Command                                     | Description                          |
| ------------------------------------------- | ------------------------------------ |
| `pnpm --filter @goodshotclub/api dev`       | Start the backend development server |
| `pnpm --filter @goodshotclub/api typecheck` | Verify TypeScript types              |
| `pnpm --filter @goodshotclub/api lint`      | Run ESLint                           |
| `pnpm --filter @goodshotclub/api build`     | Compile the backend                  |
| `pnpm --filter @goodshotclub/api start`     | Run the compiled backend             |
| `pnpm dev`                                  | Start all initialized applications   |

The backend development server uses Node.js watch mode with the tsx TypeScript loader.

The default local API URL is:

```text
http://localhost:5000
```

The versioned API prefix is:

```text
/api/v1
```

## Directory Structure

```text
apps/api/
├── src/
│   ├── config/
│   ├── constants/
│   ├── database/
│   ├── errors/
│   ├── lib/
│   ├── middleware/
│   ├── modules/
│   │   └── health/
│   ├── routes/
│   ├── types/
│   ├── utils/
│   ├── app.ts
│   └── server.ts
├── tests/
│   ├── integration/
│   └── unit/
├── package.json
├── tsconfig.json
└── README.md
```

### Directory Responsibilities

| Directory    | Responsibility                             |
| ------------ | ------------------------------------------ |
| `config`     | Environment and middleware configuration   |
| `constants`  | Shared backend constants                   |
| `database`   | Future database connectivity               |
| `errors`     | Application error classes                  |
| `lib`        | Infrastructure utilities and logging       |
| `middleware` | HTTP request processing and error handling |
| `modules`    | Feature-specific business modules          |
| `routes`     | Central API route registration             |
| `types`      | Shared backend type definitions            |
| `utils`      | Reusable backend utilities                 |
| `tests`      | Unit and integration test infrastructure   |

### Application Entry Points

`app.ts` configures the Express application, middleware, routes, and centralized error handling.

`server.ts` initializes the HTTP server, configures server timeouts, handles startup errors, and registers graceful shutdown handlers.

Separating application configuration from server initialization supports future integration testing and improves maintainability.

## Environment Configuration

The backend validates its environment configuration during application startup.

| Variable       | Purpose                   | Local default or example |
| -------------- | ------------------------- | ------------------------ |
| `NODE_ENV`     | Runtime environment       | development              |
| `PORT`         | HTTP server port          | 5000                     |
| `APP_TIMEZONE` | Application timezone      | Asia/Kolkata             |
| `WEB_URL`      | Public website origin     | http://localhost:5173    |
| `ADMIN_URL`    | Admin application origin  | http://localhost:5174    |
| `API_URL`      | Backend base URL          | http://localhost:5000    |
| `LOG_LEVEL`    | Application logging level | info                     |

Externally supplied environment variables take precedence over values loaded from the root `.env` file.

Invalid environment configuration prevents the application from starting.

## Available Endpoints

| Method | Endpoint               | Description                         |
| ------ | ---------------------- | ----------------------------------- |
| GET    | `/`                    | API welcome and version information |
| GET    | `/api/v1/health`       | Application health information      |
| GET    | `/api/v1/health/live`  | Process liveness                    |
| GET    | `/api/v1/health/ready` | Application readiness               |

The health endpoints currently verify application-level status.

MongoDB and Redis connectivity checks will be implemented when those services are integrated.

## API Response Format

Successful responses follow a standardized structure.

```json
{
  "success": true,
  "message": "Request completed successfully",
  "data": {},
  "requestId": "request-uuid"
}
```

Error responses follow a standardized structure.

```json
{
  "success": false,
  "message": "Request validation failed",
  "error": {
    "code": "VALIDATION_ERROR",
    "details": [
      {
        "field": "page",
        "message": "Invalid field value"
      }
    ]
  },
  "requestId": "request-uuid"
}
```

Error details are optional and are included when appropriate.

Every request processed by the HTTP logging middleware receives a server-generated request identifier, which is also returned through the `X-Request-ID` response header.

HTTP 204 responses do not contain a response body.

## Pagination

The backend provides reusable pagination validation and metadata utilities.

| Configuration             | Value   |
| ------------------------- | ------- |
| Default page              | 1       |
| Default page limit        | 10      |
| Maximum page limit        | 100     |
| Maximum pagination offset | 100,000 |

Pagination inputs accept positive integers and digit-only numeric strings.

Invalid input, unsafe offsets, and offsets exceeding the configured maximum are rejected through Zod validation.

Pagination metadata includes the current page, page limit, total items, total pages, and next-page and previous-page indicators.

The maximum offset is a provisional application safeguard and may be adjusted after database performance testing.

## Security

The current backend foundation includes:

- Helmet HTTP security headers.
- Configured CORS origin allowlisting.
- Disabled Express framework identification header.
- Production HTTP Strict Transport Security configuration.
- Request body size restrictions.
- URL-encoded parameter limits.
- HTTP request and header timeouts.
- Runtime environment validation.
- Centralized error handling.
- Sensitive logging field redaction.
- Generic responses for unexpected internal errors.
- Dependency security auditing.

Authentication, authorization, rate limiting, CSRF protection, and additional business-level security controls will be implemented in subsequent development stages.

CORS does not replace authentication or authorization.

Production HTTPS must be configured through the deployment infrastructure.

## Logging

The backend uses Pino and Pino HTTP for structured logging.

Development logs use human-readable formatting.

Production logs use structured JSON.

HTTP request logs include request identifiers, methods, paths, response status codes, and response durations.

Sensitive configured fields are redacted, and query strings are excluded from HTTP request path logging.

Unexpected error responses do not expose original exception messages or stack traces to clients.

## Graceful Shutdown

The HTTP server handles SIGINT and SIGTERM signals.

The shutdown process:

1. Marks the application as not ready to accept traffic.
2. Stops accepting new HTTP connections.
3. Allows existing requests to complete.
4. Executes registered cleanup operations when provided.
5. Completes shutdown or forces termination after the configured timeout.

The current shutdown timeout is 30 seconds.

Database, Redis, worker, and real-time connection cleanup will be integrated when those services are implemented.

## Dependency Management

Workspace dependencies are managed using pnpm and the committed lockfile.

A scoped dependency override currently resolves ESLint's cross-spawn dependency to version 7.1.0 to address the reported security vulnerability.

The override should be reviewed during future ESLint upgrades.

The esbuild installation script remains blocked. Existing development execution and production builds have been verified locally, but clean-install verification on an independent CI runner remains pending.

Run dependency security audits using:

```bash
pnpm audit
```

## Verification Status

The backend foundation has been verified through:

- Development and production-mode startup checks.
- HTTP security header verification.
- CORS verification.
- Health, liveness, and readiness checks.
- Centralized error response verification.
- Synchronous and asynchronous exception handling.
- Request identifier correlation.
- Sensitive information exposure checks.
- Graceful shutdown and shutdown timeout verification.
- Seventeen pagination regression assertions.
- TypeScript, ESLint, and production build checks.
- Turborepo local cache verification.
- Frozen lockfile installation.
- Dependency security auditing.

Temporary verification scripts have been removed.

Permanent automated unit and integration test suites are planned for the formal testing infrastructure stage.

## Implementation Status

The backend application foundation is implemented.

The following components remain pending:

- MongoDB connectivity and database models.
- Redis connectivity.
- Background worker infrastructure.
- Owner authentication and authorization.
- Business feature modules.
- Permanent automated testing infrastructure.
- Continuous integration and deployment.
- Production infrastructure configuration.

## Project Documentation

Additional project documentation is maintained in the root `docs` directory:

- [Product Requirements](../../docs/PRD.md)
- [System Architecture](../../docs/ARCHITECTURE.md)
- [Database Design](../../docs/DATABASE.md)
- [API Specification](../../docs/API.md)
- [Development Guide](../../docs/DEVELOPMENT.md)
- [Event Architecture](../../docs/EVENTS.md)
- [Testing Strategy](../../docs/TESTING.md)
- [Deployment Guide](../../docs/DEPLOYMENT.md)

## License

This application is part of the GoodShotClub private project and is not licensed for public distribution.
