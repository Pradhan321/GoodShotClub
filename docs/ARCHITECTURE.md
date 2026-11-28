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
