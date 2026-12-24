# GoodShotClub — System Architecture

## 1. Overview

GoodShotClub follows a modular monolith architecture
within a pnpm-based monorepo.

The system consists of two frontend applications,
one centralized backend API, a background worker
and reusable shared packages.

## 2. Architecture Principles

- Separation of concerns.
- Modular business domains.
- Single source of truth.
- Reusable shared packages.
- Secure by design.
- Independent application deployment.
- Asynchronous background processing.
- Testable business logic.
- Infrastructure automation.

## 3. Technology Stack

| Layer               | Technology                   |
| ------------------- | ---------------------------- |
| Public Frontend     | React, TypeScript, Vite      |
| Admin Frontend      | React, TypeScript, Vite      |
| Styling             | Tailwind CSS, shadcn/ui      |
| Routing             | React Router                 |
| Server State        | TanStack Query               |
| Client State        | Zustand                      |
| Forms               | React Hook Form              |
| Validation          | Zod                          |
| Backend             | Node.js, Express, TypeScript |
| Database            | MongoDB, Mongoose            |
| Cache               | Redis                        |
| Job Queue           | BullMQ                       |
| Real-Time           | Socket.IO                    |
| Authentication      | JWT, Argon2id, TOTP          |
| Payments            | Razorpay                     |
| Media               | Cloudinary                   |
| Email               | Nodemailer, SMTP             |
| WhatsApp            | WhatsApp Business Cloud API  |
| Logging             | Pino                         |
| API Documentation   | OpenAPI, Swagger             |
| Unit Testing        | Vitest                       |
| Integration Testing | Supertest                    |
| E2E Testing         | Playwright                   |
| Package Manager     | pnpm                         |
| Task Runner         | Turborepo                    |
| Infrastructure      | Docker, Nginx                |
| CI/CD               | GitHub Actions               |

The technology stack is planned and will be
validated during implementation.

## 4. Development Tooling

- Node.js: 24.x
- pnpm: 10.10.0
- TypeScript: 6.0.3
- Turborepo: 2.11.13
- ESLint: 10.16.0
- Prettier: 3.10.1

TypeScript 6 is selected because the installed
typescript-eslint version does not support
TypeScript 7.0.

eslint-config-prettier is intentionally excluded
following a dependency security warning.

## 5. High-Level Architecture

```mermaid
flowchart TD
    Guest[Guest Customer]
    Owner[Club Owner]

    Guest --> Web[Public React Website]
    Owner --> Admin[Admin React Dashboard]

    Web --> API[Express Backend API]
    Admin --> API

    API --> Mongo[(MongoDB)]
    API --> Redis[(Redis)]
    API --> Socket[Socket.IO]

    Mongo --> Outbox[Transactional Outbox]
    Outbox --> Dispatcher[Outbox Dispatcher]
    Dispatcher --> Queue[BullMQ Job Queue]
    Redis --- Queue

    Queue --> Worker[Background Worker]
    Worker --> Mongo

    API --> Payment[Razorpay]
    API --> Media[Cloudinary]

    Worker --> Email[Email Provider]
    Worker --> WhatsApp[WhatsApp Business API]

    Socket --> Web
    Socket --> Admin
```

## 6. Monorepo Structure

```text
GoodShotClub/
├── apps/
│   ├── web/
│   ├── admin/
│   ├── api/
│   └── worker/
├── packages/
│   ├── shared/
│   ├── validation/
│   ├── ui/
│   └── config/
├── infrastructure/
│   ├── docker/
│   └── nginx/
├── docs/
├── scripts/
├── tests/
├── .github/
│   └── workflows/
├── .env.example
├── package.json
├── pnpm-workspace.yaml
├── pnpm-lock.yaml
├── turbo.json
└── tsconfig.base.json
```

## 7. Application Responsibilities

### apps/web

Package name: @goodshotclub/web

Responsibilities:

- Public website.
- Online booking.
- Membership applications.
- Tournament registration.
- Public content.
- Customer inquiries.
- Payment initiation.
- Real-time availability.

### apps/admin

Package name: @goodshotclub/admin

Responsibilities:

- Administrator authentication.
- Business dashboard.
- Booking management.
- Live session management.
- Financial management.
- CRM and broadcasts.
- Content management.
- Reporting and settings.

### apps/api

Package name: @goodshotclub/api

Responsibilities:

- REST API.
- Authentication and authorization.
- Business logic.
- Database access.
- Payment verification.
- Reservation management.
- Request validation.
- Webhook processing.
- Real-time event publication.

### apps/worker

Package name: @goodshotclub/worker

Responsibilities:

- Booking expiry.
- Booking reminders.
- Membership expiry.
- Notification delivery.
- Scheduled broadcasts.
- Invoice generation.
- Report generation.
- Payment reconciliation.
- Background maintenance tasks.

The worker must reuse domain services rather
than duplicate backend business logic.

## 8. Shared Packages

### packages/shared

Package name: @goodshotclub/shared

- Shared types.
- Enumerations.
- Constants.
- Common utilities.
- Event contracts.
- API response contracts.

### packages/validation

Package name: @goodshotclub/validation

- Zod validation schemas.
- Booking validation.
- Membership validation.
- Payment request validation.
- Shared form validation.

### packages/ui

Package name: @goodshotclub/ui

- Reusable React components.
- Buttons.
- Inputs.
- Dialogs.
- Tables.
- Loading states.
- Design tokens.

### packages/config

Package name: @goodshotclub/config

- Shared development configurations.
- Common configuration utilities.
- Runtime configuration conventions.

Server-only secrets must never be exported
through browser-consumable shared packages.

## 9. Backend Modular Architecture

```text
apps/api/src/
├── config/
├── database/
├── middleware/
├── modules/
│   ├── auth/
│   ├── resources/
│   ├── reservations/
│   ├── bookings/
│   ├── sessions/
│   ├── members/
│   ├── memberships/
│   ├── tournaments/
│   ├── payments/
│   ├── refunds/
│   ├── invoices/
│   ├── products/
│   ├── inquiries/
│   ├── reviews/
│   ├── gallery/
│   ├── promotions/
│   ├── refreshments/
│   ├── expenses/
│   ├── maintenance/
│   ├── customers/
│   ├── broadcasts/
│   ├── notifications/
│   ├── analytics/
│   ├── reports/
│   ├── content/
│   ├── settings/
│   ├── audit/
│   └── webhooks/
├── events/
├── sockets/
├── utils/
├── app.ts
└── server.ts
```

## 10. Module Structure

Example booking module:

```text
bookings/
├── booking.model.ts
├── booking.repository.ts
├── booking.service.ts
├── booking.controller.ts
├── booking.routes.ts
├── booking.validation.ts
├── booking.types.ts
├── booking.events.ts
└── booking.test.ts
```

### Controller

Handles HTTP requests and responses.

### Service

Implements business rules and coordinates operations.

### Repository

Handles database access.

### Model

Defines database schemas and persistence rules.

### Validation

Validates incoming data.

### Routes

Defines API endpoints and middleware.

## 11. Request Lifecycle

```mermaid
flowchart LR
    Request --> Middleware
    Middleware --> Validation
    Validation --> Controller
    Controller --> Service
    Service --> Repository
    Repository --> Database
```

Middleware includes:

- Request identification.
- Security headers.
- CORS.
- Rate limiting.
- Authentication.
- Authorization.
- Error handling.

## 12. Reservation Architecture

All resource-consuming operations must use
a centralized reservation service.

Reservation sources:

- Online bookings.
- Manual bookings.
- Walk-in sessions.
- Tournament matches.
- Maintenance periods.

MongoDB is the authoritative source of availability.

Reservation intervals use:

[startTime, endTime)

Overlap condition:

existingStart < requestedEnd
AND
existingEnd > requestedStart

Open-ended sessions require additional handling.

To prevent concurrent double booking:

1. Start a MongoDB transaction.
2. Update the resource lock or version document.
3. Check conflicting active reservations.
4. Create the reservation and business record.
5. Commit the transaction.
6. Retry transient transaction conflicts safely.

MongoDB must run as a replica set to support
the required transactions.

Redis must not be the sole source of booking truth.

## 13. Authentication Architecture

- Owner-only administrator account.
- Argon2id password hashing.
- Short-lived JWT access tokens.
- Refresh token rotation.
- Secure HTTP-only cookies.
- CSRF protection where required.
- Two-factor authentication.
- Session revocation.
- Secure password recovery.

Guest booking access uses secure reference
verification without creating a login account.

## 14. Payment Architecture

1. Backend calculates the final amount.
2. Backend creates a Razorpay order.
3. Customer completes payment.
4. Backend verifies payment authenticity.
5. Webhook events are verified and persisted.
6. Payment status is updated idempotently.
7. Booking approval remains a separate operation.
8. Notifications are processed asynchronously.

Client-provided amounts must never be trusted.

## 15. Event-Driven Processing

Use the transactional outbox pattern.

Business changes and corresponding outbox events
must be committed within the same transaction.

The dispatcher publishes committed events
to background queues.

Workers must support idempotent processing.

Delivery is at least once, not guaranteed exactly once.

## 16. Real-Time Communication

Socket.IO will support:

- Resource availability updates.
- Booking status updates.
- Live session updates.
- Tournament scoring.
- Admin notifications.
- Broadcast progress.

Public and private socket rooms must be separated.

Sensitive events require authentication
and authorization.

Clients must refetch authoritative data
after reconnecting.

## 17. Error Handling

Use centralized error handling.

Error categories:

- Validation errors.
- Authentication errors.
- Authorization errors.
- Resource not found.
- Reservation conflicts.
- Payment errors.
- Rate limit errors.
- Internal server errors.

Production responses must not expose
stack traces or sensitive information.

## 18. Logging and Monitoring

- Structured logging using Pino.
- Request correlation IDs.
- Error tracking.
- Queue monitoring.
- Payment reconciliation monitoring.
- Health endpoints.
- Security audit logs.

Secrets and sensitive personal data must be
redacted from logs.

## 19. Development Ports

| Application     |  Port |
| --------------- | ----: |
| Public Website  |  5173 |
| Admin Dashboard |  5174 |
| Backend API     |  5000 |
| MongoDB Local   | 27017 |
| Redis Local     |  6379 |

The worker does not require a public HTTP port.

## 20. Deployment Architecture

- Public and admin applications deployed separately.
- Backend API deployed as a Node.js service.
- Worker deployed as a background service.
- MongoDB Atlas for production persistence.
- Managed Redis compatible with BullMQ.
- Cloudinary for media delivery.
- HTTPS for all public services.

## 21. Architecture Decisions

- Modular monolith instead of microservices.
- Monorepo instead of separate repositories.
- Guest bookings instead of customer accounts.
- MongoDB as authoritative business storage.
- Redis for queues and temporary data.
- Background processing for slow external operations.
- Centralized reservation management.
- Integer paise for monetary values.
- UTC timestamps with Asia/Kolkata presentation.

## 22. Current Implementation Status

Completed:

- Git initialization.
- pnpm workspace configuration.
- Turborepo configuration.
- Shared TypeScript configuration.
- ESLint and Prettier configuration.
- Environment variable template.
- VS Code workspace configuration.

Pending:

- Application initialization.
- Business modules.
- Database integration.
- Queue integration.
- Authentication.
- Automated tests.
- Production deployment.

## Phase 1 — Day 3: Implemented Backend Architecture

**Last updated:** December 2, 2026

**Implementation status:** Backend foundation implemented

This section documents the implemented backend architecture. Previously documented architecture for future business modules and infrastructure remains part of the planned system design.

### 1. Current System Architecture

GoodShotClub uses a monorepo architecture managed through pnpm workspaces and Turborepo.

The current system consists of three initialized applications:

| Application       | Technology                   | Port           | Status      |
| ----------------- | ---------------------------- | -------------- | ----------- |
| Public website    | React, TypeScript, Vite      | 5173           | Initialized |
| Admin dashboard   | React, TypeScript, Vite      | 5174           | Initialized |
| Backend API       | Node.js, Express, TypeScript | 5000           | Initialized |
| Background worker | Planned Node.js worker       | Not applicable | Pending     |

The public website and admin dashboard are independently maintained frontend applications.

The backend follows a modular monolith architecture, allowing business modules to remain logically separated while sharing a common application runtime.

### 2. Logical System Overview

```text
+-------------------+       +-------------------+
| Public Website    |       | Admin Dashboard   |
| React + Vite      |       | React + Vite      |
| Port: 5173        |       | Port: 5174        |
+---------+---------+       +---------+---------+
          |                           |
          +-------------+-------------+
                        |
                  REST API / HTTP
                        |
              +---------v---------+
              | GoodShotClub API  |
              | Express + Node.js |
              | Port: 5000        |
              +---------+---------+
                        |
              +---------v---------+
              | Business Modules  |
              | Health implemented|
              | Others planned    |
              +---------+---------+
                        |
                 Future Integration
                        |
          +-------------+-------------+
          |                           |
+---------v---------+       +---------v---------+
| MongoDB           |       | Redis             |
| Planned           |       | Planned           |
+-------------------+       +-------------------+
```

The diagram represents the intended communication architecture. Functional frontend-to-backend business integration has not yet been implemented.

MongoDB and Redis are planned infrastructure dependencies and are not currently connected.

### 3. Implemented Backend Directory Structure

```text
apps/api/
├── src/
│   ├── config/
│   │   ├── cors.ts
│   │   ├── env.ts
│   │   └── helmet.ts
│   ├── constants/
│   │   ├── app.constants.ts
│   │   ├── error.constants.ts
│   │   ├── http.constants.ts
│   │   ├── pagination.constants.ts
│   │   ├── security.constants.ts
│   │   └── server.constants.ts
│   ├── database/
│   │   └── .gitkeep
│   ├── errors/
│   │   ├── app.error.ts
│   │   └── http.errors.ts
│   ├── lib/
│   │   └── logger.ts
│   ├── middleware/
│   │   ├── error.middleware.ts
│   │   ├── http-logger.middleware.ts
│   │   └── not-found.middleware.ts
│   ├── modules/
│   │   └── health/
│   │       ├── health.controller.ts
│   │       ├── health.routes.ts
│   │       ├── health.service.ts
│   │       └── health.types.ts
│   ├── routes/
│   │   └── index.ts
│   ├── types/
│   │   └── api-response.types.ts
│   ├── utils/
│   │   ├── api-response.ts
│   │   ├── graceful-shutdown.ts
│   │   └── pagination.ts
│   ├── app.ts
│   └── server.ts
├── tests/
│   ├── integration/
│   │   └── .gitkeep
│   └── unit/
│       └── .gitkeep
├── package.json
├── tsconfig.json
└── README.md
```

### 4. Architectural Responsibilities

| Layer                    | Responsibility                                      |
| ------------------------ | --------------------------------------------------- |
| Configuration            | Environment validation and middleware configuration |
| Constants                | Centralized application configuration values        |
| Routes                   | Endpoint registration and request routing           |
| Middleware               | Cross-cutting HTTP request processing               |
| Controllers              | HTTP request and response coordination              |
| Services                 | Business logic and application operations           |
| Repositories             | Planned database access abstraction                 |
| Database                 | Planned database connection management              |
| Errors                   | Standardized application error definitions          |
| Types                    | Shared backend type contracts                       |
| Utilities                | Reusable application functionality                  |
| Infrastructure libraries | Logging and future infrastructure integrations      |

Business logic should remain independent of HTTP-specific request and response objects wherever practical.

Controllers should delegate business operations to services rather than directly accessing database models.

Repositories will be introduced when persistent business modules are implemented.

### 5. Application and Server Separation

The backend separates Express application configuration from HTTP server initialization.

#### Application Layer

File: `src/app.ts`

Responsibilities:

- Create the Express application.
- Disable framework identification.
- Register HTTP request logging.
- Register security middleware.
- Configure CORS.
- Configure request body parsing.
- Register application endpoints.
- Register versioned API routes.
- Register unknown route handling.
- Register centralized error handling.
- Export the configured Express application.

#### Server Layer

File: `src/server.ts`

Responsibilities:

- Create the Node.js HTTP server.
- Configure HTTP server timeouts.
- Register graceful shutdown handlers.
- Handle server initialization failures.
- Handle port conflicts.
- Start listening on the configured port.
- Record application startup information.

This separation allows future integration tests to import the Express application without automatically starting a network listener.

### 6. HTTP Request Lifecycle

The current middleware and routing sequence is:

```text
Incoming HTTP Request
          |
          v
HTTP Logging and Request Identification
          |
          v
Helmet Security Middleware
          |
          v
CORS Middleware
          |
          v
JSON Body Parser
          |
          v
URL-Encoded Body Parser
          |
          v
Application Route Matching
          |
          v
Feature Router
          |
          v
Controller
          |
          v
Service
          |
          v
Standardized API Response
          |
          v
Outgoing HTTP Response
```

Unknown routes are forwarded to the not-found middleware.

Errors generated during request processing are forwarded to the centralized error middleware.

The error middleware is registered after the application routes and not-found middleware.

HTTP request completion is recorded by the HTTP logging middleware.

Middleware may terminate a request early, including CORS preflight responses and request parsing failures.

### 7. Planned Business Module Architecture

Future business modules should follow a feature-oriented structure.

Example:

```text
modules/
└── bookings/
    ├── booking.routes.ts
    ├── booking.controller.ts
    ├── booking.service.ts
    ├── booking.repository.ts
    ├── booking.model.ts
    ├── booking.validation.ts
    └── booking.types.ts
```

The intended business request flow is:

```text
Route
  |
  v
Authentication and Authorization
  |
  v
Request Validation
  |
  v
Controller
  |
  v
Service
  |
  v
Repository
  |
  v
Database
```

The booking module shown above is illustrative and has not yet been implemented.

Authentication, authorization, repository abstraction, and persistent business models will be introduced during subsequent development stages.

### 8. Environment Configuration Architecture

Environment configuration is centralized in:

```text
src/config/env.ts
```

The backend loads environment configuration from the root `.env` file and validates supported variables using Zod.

Configuration precedence:

```text
Externally supplied environment variables
                    |
                    v
Root .env file values
                    |
                    v
Schema-defined defaults
                    |
                    v
Zod runtime validation
                    |
                    v
Frozen configuration object
```

Externally supplied environment variables are not overwritten by dotenv.

A missing root `.env` file is permitted when all required configuration is supplied through other environment sources.

Invalid configuration prevents successful application initialization.

Validation failures identify invalid configuration fields without printing their sensitive values.

Application modules should consume validated configuration through the centralized environment module rather than independently parsing environment variables.

Database, Redis, authentication, and external service configuration validation will be extended when those integrations are implemented.

### 9. Security Architecture

The current security foundation includes:

| Security mechanism                | Implementation                |
| --------------------------------- | ----------------------------- |
| HTTP security headers             | Helmet                        |
| Cross-origin restrictions         | Configured origin allowlist   |
| Framework identification          | Express X-Powered-By disabled |
| JSON body restrictions            | 100 KB                        |
| URL-encoded body restrictions     | 100 KB                        |
| URL-encoded parameter limit       | 100                           |
| HTTP request timeout              | 30 seconds                    |
| HTTP headers timeout              | 15 seconds                    |
| HTTP keep-alive timeout           | 5 seconds                     |
| CORS preflight cache duration     | 600 seconds                   |
| Production HSTS maximum age       | 31,536,000 seconds            |
| Runtime configuration validation  | Zod                           |
| Sensitive logging field redaction | Pino                          |
| Unexpected error protection       | Generic client-facing errors  |

Allowed browser origins are derived from the configured public website and admin application URLs.

Credentialed CORS requests are enabled for allowed origins.

CORS is a browser security mechanism and does not replace authentication, authorization, or network-level access controls.

The HTTP request timeout governs request reception rather than providing a universal execution deadline for business operations.

Production HSTS is enabled by configuration, but actual HTTPS termination must be provided through deployment infrastructure.

The following security mechanisms remain planned:

- Owner authentication.
- Role and permission enforcement.
- Access and refresh token management.
- Secure authentication cookies.
- Configurable two-factor authentication.
- CSRF protection.
- Rate limiting.
- Audit logging for administrative actions.
- Production HTTPS and reverse proxy configuration.
- Secrets management and credential rotation.

### 10. Structured Logging Architecture

Application logging is implemented using Pino.

HTTP request logging is implemented using Pino HTTP.

```text
Application Components
          |
          v
Centralized Pino Logger
          |
          +----------------------+
          |                      |
          v                      v
Development Logs          Production Logs
Human-readable format     Structured JSON
```

The centralized logger includes application identity, application version, runtime environment, timestamps, and configured log severity.

HTTP request logging includes:

- Server-generated request identifier.
- HTTP method.
- Request path.
- Response status code.
- Response duration.

Query strings are excluded from HTTP request path logging.

Configured sensitive fields are redacted, including authentication headers, cookies, passwords, tokens, and one-time passwords.

Redaction is based on configured field paths. Developers must avoid logging sensitive information through unprotected fields or arbitrary message strings.

Production log aggregation, alerting, distributed tracing, and long-term log retention remain planned.

### 11. Request Correlation Architecture

Each request processed by the HTTP logging middleware receives a server-generated UUID.

```text
Incoming Request
       |
       v
Generate Request UUID
       |
       +-----------------------+
       |                       |
       v                       v
HTTP Request Logs       X-Request-ID Header
       |                       |
       v                       v
Application Error Logs  Standard JSON Response
```

The same request identifier is used to correlate HTTP request logs, application error logs, and standardized API responses.

Client-provided request identifiers are not used as trusted server-generated identifiers.

Distributed correlation across future worker jobs and external services will require additional propagation mechanisms.

### 12. Centralized Error Handling Architecture

The backend defines a reusable application error class and specialized HTTP error classes.

```text
Request Processing Error
          |
          v
Centralized Error Middleware
          |
          +--------------------------+
          |                          |
          v                          v
Recognized Error              Unexpected Error
          |                          |
          v                          v
Normalized Status             Generic HTTP 500
and Application Code          Error Response
          |                          |
          +------------+-------------+
                       |
                       v
Standardized Error Response
```

Recognized error categories include:

- Application-defined errors.
- Zod validation errors.
- Malformed JSON errors.
- Oversized request payloads.
- Unsupported request encodings.
- Invalid or incomplete request bodies.
- Unknown application routes.

Unexpected errors return a generic client-facing response and are recorded through structured logging.

Express 5 forwards rejected promises from asynchronous route handlers into the error-handling pipeline.

Detached asynchronous operations and background jobs require their own error-handling mechanisms.

The current error normalization maps Zod errors to HTTP 422. Future modules must distinguish client-input validation failures from internal data validation failures where necessary.

Application error messages must be safe for client exposure.

### 13. Standardized Response Architecture

Reusable API response utilities are maintained in:

```text
src/utils/api-response.ts
```

Shared response type definitions are maintained in:

```text
src/types/api-response.types.ts
```

Implemented response utilities:

| Utility       | Responsibility                                          |
| ------------- | ------------------------------------------------------- |
| sendSuccess   | Standard successful JSON response                       |
| sendCreated   | HTTP 201 resource creation response                     |
| sendPaginated | Successful collection response with pagination metadata |
| sendError     | Standardized error response                             |
| sendNoContent | HTTP 204 response without a body                        |

Standardized responses provide consistent response contracts across future feature modules.

HTTP status codes represent transport-level outcomes, while application error codes provide machine-readable application-level information.

HTTP 204 responses do not contain JSON bodies.

### 14. Pagination Architecture

Pagination validation and metadata generation are centralized in:

```text
src/utils/pagination.ts
```

Pagination configuration constants are maintained in:

```text
src/constants/pagination.constants.ts
```

Current configuration:

| Configuration      | Value   |
| ------------------ | ------- |
| Default page       | 1       |
| Default page limit | 10      |
| Maximum page limit | 100     |
| Maximum offset     | 100,000 |

Pagination processing:

```text
Incoming Pagination Parameters
              |
              v
Zod Input Validation
              |
              v
Safe Integer and Offset Validation
              |
              v
Validated Page, Limit and Skip
              |
              v
Future Repository Query
              |
              v
Pagination Metadata Generation
              |
              v
Standardized Paginated Response
```

Pagination inputs accept positive integers and digit-only numeric strings.

Unsafe integer values and offsets exceeding the configured maximum are rejected.

The offset limit is a provisional performance safeguard and must be reviewed after database integration and query performance testing.

Cursor-based pagination may be introduced for large collections.

No persistent paginated business endpoint has been implemented yet.

### 15. Health Monitoring Architecture

The health module is the first implemented feature module.

```text
modules/health/
├── health.routes.ts
├── health.controller.ts
├── health.service.ts
└── health.types.ts
```

The health module exposes three endpoints:

| Endpoint               | Responsibility                       |
| ---------------------- | ------------------------------------ |
| `/api/v1/health`       | Application-level health information |
| `/api/v1/health/live`  | Process liveness                     |
| `/api/v1/health/ready` | Application readiness                |

Liveness determines whether the application process can respond to HTTP requests.

Readiness determines whether the application is currently marked as accepting traffic.

The readiness service maintains an application lifecycle state that can be changed during shutdown.

MongoDB and Redis dependency states currently return `not_configured`.

Dependency-aware readiness will be introduced when database and cache connectivity are implemented.

Health responses are configured with `Cache-Control: no-store`.

### 16. Graceful Shutdown Architecture

Graceful shutdown is implemented in:

```text
src/utils/graceful-shutdown.ts
```

Supported process signals:

- SIGINT
- SIGTERM

Shutdown sequence:

```text
Shutdown Signal Received
           |
           v
Check Existing Shutdown State
           |
           v
Mark Application as Not Ready
           |
           v
Start 30-Second Shutdown Timer
           |
           v
Stop Accepting New HTTP Connections
           |
           v
Allow Active Requests to Complete
           |
           v
Execute Optional Cleanup Handler
           |
           v
Complete Shutdown Successfully
```

If the shutdown timeout is exceeded, the server attempts to close active HTTP connections and forces process termination with a failure exit code.

Duplicate shutdown signals are guarded against initiating another shutdown sequence.

Future cleanup handlers will manage:

- MongoDB connections.
- Redis connections.
- Background worker resources.
- Real-time communication connections.
- Other application infrastructure resources.

The current timeout covers the registered HTTP shutdown and cleanup sequence. Additional handling may be required for leaked process handles and upgraded connections such as WebSockets.

Native Linux SIGTERM behavior remains to be verified.

### 17. TypeScript and Build Architecture

The backend uses TypeScript with native ECMAScript modules.

| Configuration             | Value        |
| ------------------------- | ------------ |
| Runtime                   | Node.js 24.x |
| TypeScript target         | ES2023       |
| Module system             | NodeNext     |
| Module resolution         | NodeNext     |
| Source directory          | src          |
| Build output directory    | dist         |
| Source maps               | Enabled      |
| Incremental compilation   | Enabled      |
| Emit on compilation error | Disabled     |

The backend extends the root TypeScript configuration to maintain consistent strictness rules across the monorepo.

Relative TypeScript imports use JavaScript file extensions to support native ESM execution after compilation.

Development execution uses:

```bash
node --watch --import tsx src/server.ts
```

Production-mode execution uses:

```bash
node dist/server.js
```

The backend is compiled using the TypeScript compiler.

### 18. Monorepo Task Orchestration

Turborepo manages workspace-level development and verification tasks.

Implemented workspace commands include:

| Command           | Purpose                        |
| ----------------- | ------------------------------ |
| pnpm dev          | Start initialized applications |
| pnpm typecheck    | Run workspace type checking    |
| pnpm lint         | Run workspace lint checks      |
| pnpm build        | Build initialized applications |
| pnpm format       | Format supported project files |
| pnpm format:check | Verify project formatting      |

Local Turborepo caching has been verified across the public website, admin dashboard, and backend API.

Remote caching remains disabled.

Permanent automated test execution will be integrated into the workspace task pipeline during the testing infrastructure stage.

### 19. Dependency Security Architecture

Workspace dependencies are managed through pnpm and the committed lockfile.

A scoped dependency override currently resolves ESLint's cross-spawn dependency to version 7.1.0.

```json
{
  "pnpm": {
    "overrides": {
      "eslint@10.16.0>cross-spawn": "7.1.0"
    }
  }
}
```

The override addresses the reported dependency vulnerability without introducing an unnecessary direct application dependency.

The override must be reviewed during future ESLint upgrades.

Dependency security auditing is performed using:

```bash
pnpm audit
```

The final Day 3 dependency audit reported no known vulnerabilities.

The esbuild installation script remains blocked. Local execution and production builds succeeded, but independent clean-install verification remains pending.

### 20. Architectural Implementation Status

| Component                      | Status      |
| ------------------------------ | ----------- |
| Monorepo architecture          | Implemented |
| Public frontend foundation     | Implemented |
| Admin frontend foundation      | Implemented |
| Backend application foundation | Implemented |
| Modular backend structure      | Implemented |
| Runtime environment validation | Implemented |
| HTTP security foundation       | Implemented |
| Structured logging             | Implemented |
| Request correlation            | Implemented |
| Centralized error handling     | Implemented |
| Standardized API responses     | Implemented |
| Pagination utilities           | Implemented |
| Health monitoring foundation   | Implemented |
| Graceful shutdown foundation   | Implemented |
| MongoDB connectivity           | Pending     |
| Redis connectivity             | Pending     |
| Background worker              | Pending     |
| Shared workspace packages      | Pending     |
| Owner authentication           | Pending     |
| Business feature modules       | Pending     |
| Permanent automated testing    | Pending     |
| Continuous integration         | Pending     |
| Production infrastructure      | Pending     |

### 21. Architecture Decisions and Limitations

The following architectural decisions have been established during backend foundation development:

| Decision                                       | Rationale                                                          |
| ---------------------------------------------- | ------------------------------------------------------------------ |
| Modular monolith                               | Reduce operational complexity while maintaining feature boundaries |
| Separate application and server initialization | Improve maintainability and integration testability                |
| Native ECMAScript modules                      | Maintain compatibility with modern Node.js                         |
| Zod runtime validation                         | Validate external input and configuration                          |
| Pino structured logging                        | Establish consistent operational logging                           |
| Centralized response utilities                 | Maintain predictable API contracts                                 |
| Server-generated request identifiers           | Support request correlation                                        |
| Offset-based pagination with limits            | Establish reusable pagination safeguards                           |
| Separate liveness and readiness endpoints      | Support future infrastructure health management                    |
| Graceful shutdown                              | Support controlled application termination                         |
| Scoped dependency override                     | Apply targeted dependency security remediation                     |

These decisions establish the initial backend foundation and may be refined as the application evolves.

The current implementation has been verified locally but is not yet production-ready.

Database transaction behavior, infrastructure failure recovery, production deployment, permanent automated testing, and business-level security controls remain outside the completed Day 3 implementation scope.

## Day 4 — Database Infrastructure Architecture

### Infrastructure topology

```mermaid
flowchart TD
    WEB[Public Web Application]
    ADMIN[Admin Application]
    API[Express REST API]
    DB[MongoDB Replica Set rs0]
    REDIS[Redis]
    MV[MongoDB Named Volumes]
    RV[Redis Named Volume]

    WEB --> API
    ADMIN --> API
    API --> DB
    API --> REDIS
    DB --> MV
    REDIS --> RV
```

### Database responsibilities

MongoDB is the authoritative persistence layer for business data, including customers, resources, bookings, payments, memberships and operational records.

Redis provides infrastructure for future caching, rate limiting, temporary application state and background job processing.

Redis must not become the authoritative source of booking or payment records.

### Connection management

Database connections are managed through dedicated modules:

- `apps/api/src/database/mongodb.ts`
- `apps/api/src/database/redis.ts`
- `apps/api/src/database/index.ts`

Connection configuration is centralized in the environment configuration and database constants modules.

### Application startup lifecycle

1. Validate environment configuration.
2. Initialize MongoDB.
3. Initialize Redis.
4. Complete database initialization.
5. Start accepting HTTP requests.

A required dependency initialization failure prevents HTTP server startup. Partially initialized connections are cleaned up, and the process exits with a non-zero exit code.

### Runtime dependency recovery

The API remains alive during temporary database outages.

MongoDB and Redis connections recover automatically under the tested local container restart scenarios.

Redis uses incremental retry delays with a maximum delay of 5 seconds.

### Health semantics

- General health describes application process health.
- Liveness determines whether the application process is responsive.
- Readiness determines whether the application can accept traffic based on lifecycle and dependency availability.

Readiness returns HTTP 503 when a required dependency is unavailable and HTTP 200 after recovery.

### Graceful shutdown

The application stops accepting traffic, closes the HTTP server and releases database connections during graceful shutdown.

### Transaction strategy

MongoDB replica set transactions support atomic business operations.

The booking engine will additionally implement resource-level concurrency control and overlapping reservation detection.

Transaction support alone does not prevent double bookings.

### Production considerations

Production infrastructure requires authenticated connections, encrypted transport, managed database availability, backups, monitoring and tested recovery procedures.

The local single-node replica set does not provide high availability.

## Implemented Authentication Architecture

The authentication module follows a layered modular monolith architecture.

### Components

- Authentication routes
- Authentication controllers
- Authentication service
- Password service
- JWT token service
- Session service
- Owner and session models
- Authentication middleware
- Owner authorization middleware
- CSRF protection middleware
- Redis-backed login rate limiting middleware
- Authentication cookie utilities

### Shared Workspace Packages

@​goodshotclub/shared:

- Authentication constants
- Owner roles and account statuses
- Shared authentication types
- Password policy constants

@​goodshotclub/validation:

- Owner provisioning validation
- Login request validation
- Shared Zod schemas

### Authentication Security

- Argon2id password hashing.
- Separate access and refresh JWT signing secrets.
- JWT issuer, audience, expiration and token type validation.
- HttpOnly authentication cookies.
- Origin and custom-header CSRF protection.
- Server-side session validation.
- Atomic refresh token rotation.
- Refresh token reuse detection.
- Server-side session revocation.
- Redis-backed login rate limiting.
- Fail-closed login behaviour when Redis is unavailable.

### Owner Provisioning

Owner accounts are created through an internal CLI.
A unique database index enforces the single-owner constraint.

Successful login uses a targeted database update for lastLoginAt
and optional password rehashing, preserving immutable role restrictions.

### Dependency Responsibilities

MongoDB is the authoritative store for owner accounts and sessions.

Redis provides authentication rate limiting.

The API remains alive during Redis failure, reports unsuccessful
readiness and rejects login requests until Redis recovers.

### Pending Production Hardening

- Production HTTPS and secure cookie verification.
- Browser-based authentication integration tests.
- Cross-tab and concurrent refresh coordination.
- Account-level rate limiting.
- Trusted reverse-proxy configuration.
- Authentication audit logging.
- Owner password recovery and password change workflows.
- Configurable two-factor authentication.
- Production database index initialization.
- Automated authentication regression and concurrency tests.

## Resource and Club Configuration Architecture

Implemented during Phase 1, Day 6.

The backend follows a modular monolith architecture.

### Resource module

Location: apps/api/src/modules/resource

Responsibilities:

- Resource creation and retrieval
- Resource pricing configuration
- Resource lifecycle management
- Maintenance status management
- Soft deletion and archival
- Public resource projection
- Pagination and filtering

### Club module

Location: apps/api/src/modules/club

Responsibilities:

- Singleton club configuration
- Weekly operating hours
- Booking policy configuration
- Public configuration projection
- Concurrent configuration update protection

### Request lifecycle

Administrative read requests:

Router -> Authentication -> Owner authorization
-> Controller -> Validation -> Service
-> Mongoose model -> MongoDB

Administrative write requests:

Router -> Authentication -> Owner authorization
-> Trusted origin and CSRF verification
-> Controller -> Validation -> Service
-> Mongoose model -> MongoDB

Public requests:

Router -> Controller -> Service
-> Mongoose model -> Public response mapper

### Shared packages

packages/shared contains domain constants and
TypeScript interfaces.

packages/validation contains reusable Zod schemas
for resource and club configuration inputs.

### Data consistency

MongoDB remains the authoritative data source.

Resource writes use Mongoose optimistic concurrency.

Club settings updates use version-based conditional
database updates.

Redis caching is not currently used for resources
or club settings.

Public configuration reflects persisted changes
without cache invalidation delays.

### Future booking integration

The booking engine will enforce resource availability,
operating hours, booking policies, reservation conflicts
and transaction-based double-booking prevention.

Resource maintenance, archival and configuration
changes must become reservation-aware before launch.

## Booking Engine Architecture

The booking engine is implemented as a dedicated module within
the modular monolith API.

### Module Responsibilities

- Booking controllers and routes
- Booking policy validation
- Availability calculation
- Pricing calculation
- Transactional booking creation
- Booking retrieval and pagination
- Reservation conflict detection
- Resource-level transaction coordination
- Booking reference generation
- Public and admin response mapping

### Booking Creation Flow

1. Validate the incoming request.
2. Verify the resource exists.
3. Ensure the resource lock document exists.
4. Start a MongoDB transaction.
5. Acquire the resource lock.
6. Retrieve resource and club configuration.
7. Validate booking policies.
8. Check overlapping blocking reservations.
9. Calculate pricing on the server.
10. Create the booking record.
11. Create the corresponding reservation.
12. Commit the transaction.
13. Return the appropriate booking response.

### Double Booking Prevention

The resource lock serializes competing reservation-writing
transactions for the same resource.

Reservation intervals use half-open boundaries.

Two intervals overlap when:

existingStart < requestedEnd
AND
existingEnd > requestedStart

Adjacent reservations are permitted.

Confirmed reservations and unexpired held reservations block
availability.

Released reservations and expired holds do not block availability.

Availability responses are advisory. The final availability check
occurs inside the booking creation transaction.

### Security Boundaries

- Public requests cannot assign booking source, status, or price.
- Admin booking endpoints require owner authentication.
- Admin mutations require trusted origin and CSRF protection.
- Public receipts exclude private customer information.
- Input validation is performed using shared Zod schemas.

### Outstanding Production Requirements

- Booking lifecycle and expiration processing.
- Booking request idempotency.
- Public booking rate limiting and abuse prevention.
- Coordination of resource and club configuration changes
  with reservation-writing transactions.
- Payment integration and reconciliation.
- Notification delivery.
- Persistent automated integration and regression test suites.

## Booking Lifecycle and Walk-in Architecture

### Booking Module Extensions

The booking module now includes the following additional components:

```text
modules/booking/
├── services/
│   ├── booking-expiration.scheduler.ts
│   ├── booking-expiration.service.ts
│   ├── booking-lifecycle.service.ts
│   ├── booking-transaction.service.ts
│   └── resource-occupancy.service.ts
└── utils/
    └── booking-lifecycle.ts
```

These components separate lifecycle rules, transaction orchestration, expiration processing and resource occupancy validation.

### Walk-in Module

The walk-in module follows the existing modular backend architecture.

Its responsibilities include:

- Immediate session creation.
- Resource and operating-hours validation.
- Reservation conflict prevention.
- Customer snapshot handling.
- Actual duration calculation.
- Walk-in billing.
- Transactional session completion.
- Paginated session retrieval.
- Owner-only administrative endpoints.

### Booking State Machine

```mermaid
stateDiagram-v2
    [*] --> pending
    [*] --> confirmed: Offline booking
    pending --> confirmed: Approve
    pending --> rejected: Reject
    pending --> cancelled: Cancel
    pending --> expired: Expire
    confirmed --> ongoing: Start
    confirmed --> cancelled: Cancel
    confirmed --> no_show: No-show
    ongoing --> completed: Complete
```

Lifecycle transitions are validated centrally before persistence.

Terminal states cannot transition further.

### Shared Resource Concurrency Control

```mermaid
flowchart TD
    A[Online or offline booking] --> C[MongoDB transaction]
    B[Walk-in request] --> C
    C --> D[Acquire resource lock]
    D --> E[Validate resource and policy]
    E --> F[Check reservation conflicts]
    F --> G{Conflict detected}
    G -->|Yes| H[Return HTTP 409]
    G -->|No| I[Persist session and reservation]
    I --> J[Commit transaction]
```

Booking and walk-in creation share the same resource lock and reservation infrastructure.

MongoDB is the authoritative source of reservation state.

Redis is not used as the authoritative booking lock.

### Cross-module Occupancy Protection

Resource occupancy is checked across both bookings and walk-ins.

An ongoing walk-in prevents a scheduled booking from starting.

An ongoing booking prevents a new walk-in from starting.

Occupancy checks are performed after acquiring the resource lock within the transaction.

### Automatic Booking Expiration Scheduler

The API includes an internal booking expiration scheduler.

Configuration:

- Execution interval: 60 seconds.
- Default batch size: 100 bookings.
- Initial execution during application startup.
- Subsequent executions scheduled after the previous execution finishes.
- Transactional expiration and reservation release.
- Conflict and not-found handling for concurrent state changes.

Scheduler executions do not overlap within the same API process.

Shared transactional resource locking protects expiration operations against concurrent lifecycle updates.

### Walk-in Billing Architecture

Walk-in pricing uses the hourly rate captured when the session is created.

At completion:

1. Calculate elapsed duration.
2. Round actual duration upward to whole minutes.
3. Apply a minimum billable duration of 60 minutes.
4. Round billable duration upward to the next hourly interval.
5. Calculate the final price using integer paise.
6. Preserve the existing payment status.
7. Release the associated reservation transactionally.

The billing policy remains provisional pending owner confirmation.

### API Startup Sequence

```mermaid
flowchart TD
    A[Load environment configuration] --> B[Connect MongoDB and Redis]
    B --> C[Verify database readiness]
    C --> D[Load application modules]
    D --> E[Initialize database models]
    E --> F[Start expiration scheduler]
    F --> G[Start HTTP server]
    G --> H[Register graceful shutdown]
    H --> I[Enable application readiness]
```

Connection-first initialization reduces model initialization failures associated with database connection timing.

### Graceful Shutdown

The application shutdown mechanism disables readiness, closes the HTTP server, stops the expiration scheduler and disconnects database clients.

Startup failures trigger infrastructure cleanup.

Production deployments must independently verify required indexes, graceful shutdown behaviour and infrastructure readiness.

### Current Architectural Limitations

- The scheduler currently runs within the API process.
- A dedicated worker and durable job infrastructure remain future improvements.
- Production-scale concurrency and multi-instance load testing remain outstanding.
- Resource configuration changes require further booking-aware safeguards.
- Payment processing, customer management and revenue reporting are planned for the next development phase.
