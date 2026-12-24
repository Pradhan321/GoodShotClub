# GoodShotClub — Development Roadmap

## 1. Development Approach

The project will be developed incrementally
using production-oriented engineering practices.

Each development session follows:

1. Understand requirements.
2. Design the implementation.
3. Write code.
4. Explain important concepts.
5. Validate functionality.
6. Write relevant tests.
7. Update documentation.
8. Commit changes.
9. Push changes to GitHub.

## 2. Development Estimate

| Phase | Description              | Estimated Duration |
| ----- | ------------------------ | ------------------ |
| 1     | Project Foundation       | 2 weeks            |
| 2     | Core Booking and CRM     | 4 weeks            |
| 3     | Public Website           | 2 weeks            |
| 4     | Payments and Billing     | 3 weeks            |
| 5     | Membership Management    | 2 weeks            |
| 6     | Tournament Management    | 3 weeks            |
| 7     | Advanced Club Management | 4 weeks            |
| 8     | Production Readiness     | 2 weeks            |

Total estimated duration: 22 weeks.

This is a planning estimate, not a fixed deadline.

## 3. Phase 1 — Project Foundation

### Day 1: Development Environment and Monorepo

- [x] Verify Node.js.
- [x] Verify npm.
- [x] Verify pnpm.
- [x] Verify Git.
- [x] Verify Docker.
- [x] Verify Docker Compose.
- [x] Resolve Node.js PATH conflict.
- [x] Configure Node.js LTS.
- [x] Initialize Git repository.
- [x] Initialize root package.json.
- [x] Configure pnpm workspaces.
- [x] Create monorepo directory structure.
- [x] Install Turborepo.
- [x] Configure turbo.json.
- [x] Configure .gitignore.
- [x] Configure .npmrc.
- [x] Configure TypeScript.
- [x] Configure ESLint.
- [x] Configure Prettier.
- [x] Resolve TypeScript compatibility issue.
- [x] Verify dependency security audit.
- [x] Configure environment template.
- [x] Configure VS Code workspace.
- [x] Create README.md.
- [x] Preserve empty directories.
- [x] Create initial Git commit.
- [x] Synchronize GitHub repository.
- [x] Add complete project documentation.
- [x] Verify documentation commit.

### Day 2: Frontend Initialization

- [x] Initialize public React application.
- [x] Initialize admin React application.
- [x] Configure Vite.
- [x] Configure application TypeScript settings.
- [x] Configure Tailwind CSS.
- [x] Configure React linting rules.
- [x] Configure workspace scripts.
- [x] Configure development ports.
- [x] Run applications simultaneously.
- [x] Verify production builds.
- [x] Test Turborepo caching.
- [x] Commit changes.

### Remaining Foundation Tasks

- [x] Initialize Express backend.
- [x] Initialize background worker.
- [x] Initialize shared packages.
- [x] Configure shared validation.
- [x] Configure shared UI components.
- [x] Configure environment validation.
- [x] Configure MongoDB.
- [x] Configure MongoDB replica set.
- [x] Configure Redis.
- [ ] Configure BullMQ.
- [ ] Configure Docker Compose.
- [ ] Configure centralized error handling.
- [ ] Configure structured logging.
- [ ] Implement administrator authentication.
- [ ] Implement refresh token management.
- [ ] Implement two-factor authentication.
- [ ] Configure API documentation.
- [ ] Configure automated testing.
- [ ] Configure GitHub Actions.

### Phase 1 Completion Criteria

- All applications start successfully.
- Workspace builds succeed.
- Type checking succeeds.
- Linting succeeds.
- Database connections work.
- Background jobs can execute.
- Administrator authentication works.
- Initial CI pipeline passes.

## 4. Phase 2 — Core Booking and CRM

### Resource Management

- [ ] Resource category schemas.
- [ ] Resource schemas.
- [ ] Resource CRUD APIs.
- [ ] Pricing rules.
- [ ] Operating schedules.

### Reservation Engine

- [ ] Reservation schemas.
- [ ] Resource locking.
- [ ] Availability calculation.
- [ ] Conflict detection.
- [ ] Transaction management.
- [ ] Concurrent booking tests.

### Booking Management

- [ ] Booking schemas.
- [ ] Guest booking APIs.
- [ ] Booking quotes.
- [ ] Pending reservations.
- [ ] Administrator approval.
- [ ] Booking expiry.
- [ ] Booking cancellation.
- [ ] Booking rescheduling.
- [ ] No-show management.
- [ ] Secure booking tracking.

### Walk-In Sessions

- [ ] Session creation.
- [ ] Session duration tracking.
- [ ] Session extension.
- [ ] Session completion.
- [ ] Billing calculations.

### CRM

- [ ] Customer schemas.
- [ ] Customer deduplication.
- [ ] Customer history.
- [ ] Customer segmentation.
- [ ] Marketing consent.
- [ ] Customer management dashboard.

## 5. Phase 3 — Public Website

- [ ] Brand design system.
- [ ] Responsive navigation.
- [ ] Homepage.
- [ ] Hero image slider.
- [ ] About page.
- [ ] Gaming resources page.
- [ ] Online booking interface.
- [ ] Booking tracking interface.
- [ ] Membership pages.
- [ ] Tournament pages.
- [ ] Product showcase.
- [ ] Product inquiries.
- [ ] Gallery.
- [ ] Reviews.
- [ ] Contact page.
- [ ] Footer.
- [ ] SEO configuration.
- [ ] Accessibility checks.
- [ ] Content management integration.

Features depending on later phases may
initially use clearly identified placeholders.

## 6. Phase 4 — Payments and Billing

- [ ] Razorpay test integration.
- [ ] Backend payment order creation.
- [ ] Payment verification.
- [ ] Webhook processing.
- [ ] Manual cash and UPI payments.
- [ ] Payment reconciliation.
- [ ] Cancellation policy engine.
- [ ] Full and partial refunds.
- [ ] Invoice generation.
- [ ] PDF receipts.
- [ ] Refreshment billing.
- [ ] Combined session billing.
- [ ] Financial transaction history.
- [ ] Payment security tests.

## 7. Phase 5 — Membership Management

- [ ] Membership plan management.
- [ ] Membership application.
- [ ] Membership approval.
- [ ] Membership payments.
- [ ] Member profile creation.
- [ ] Public member directory.
- [ ] Membership benefits.
- [ ] Benefit usage tracking.
- [ ] QR membership cards.
- [ ] Secure membership verification.
- [ ] Membership renewal.
- [ ] Membership expiry.
- [ ] Renewal reminders.
- [ ] Membership dashboard.

## 8. Phase 6 — Tournament Management

- [ ] Tournament creation.
- [ ] Tournament registration.
- [ ] Registration payments.
- [ ] Participant approval.
- [ ] Single elimination fixtures.
- [ ] Double elimination fixtures.
- [ ] Round robin fixtures.
- [ ] League format.
- [ ] Match scheduling.
- [ ] Resource reservations.
- [ ] Live scoring.
- [ ] Score correction history.
- [ ] Automatic progression.
- [ ] Leaderboards.
- [ ] Tournament results.
- [ ] Tournament dashboard.

## 9. Phase 7 — Advanced Club Management

- [ ] Advanced administrator dashboard.
- [ ] Promotions and coupons.
- [ ] Expense management.
- [ ] Recurring expenses.
- [ ] Maintenance management.
- [ ] Revenue analytics.
- [ ] Resource utilization reports.
- [ ] Customer retention analytics.
- [ ] PDF reports.
- [ ] Excel reports.
- [ ] Email notifications.
- [ ] WhatsApp Business integration.
- [ ] Message templates.
- [ ] Customer broadcasts.
- [ ] Scheduled campaigns.
- [ ] Delivery tracking.
- [ ] Consent enforcement.
- [ ] Content management.
- [ ] Business settings.
- [ ] Audit logs.

## 10. Phase 8 — Production Readiness

- [ ] Complete unit testing.
- [ ] Complete integration testing.
- [ ] Complete end-to-end testing.
- [ ] Concurrent booking testing.
- [ ] Payment reconciliation testing.
- [ ] Load testing.
- [ ] Security testing.
- [ ] Accessibility testing.
- [ ] Performance optimization.
- [ ] Database index review.
- [ ] Production environment setup.
- [ ] Production domain setup.
- [ ] HTTPS configuration.
- [ ] Automated deployment.
- [ ] Backup automation.
- [ ] Backup restoration testing.
- [ ] Monitoring and alerts.
- [ ] Owner acceptance testing.
- [ ] Production launch.

## 11. Git Workflow

Primary branch:

- main

Feature branch examples:

- feat/booking-engine
- feat/admin-authentication
- feat/membership-management
- fix/reservation-conflict
- docs/api-documentation

Use feature branches for substantial changes.

The main branch should remain in a
verified and deployable state as development matures.

## 12. Commit Conventions

Use Conventional Commits.

Examples:

- chore: initialize project tooling
- feat: implement booking creation
- fix: prevent overlapping reservations
- docs: update API documentation
- test: add payment verification tests
- refactor: extract reservation service
- perf: optimize availability queries
- ci: configure GitHub Actions
- build: configure production build

## 13. Coding Standards

- TypeScript strict mode.
- Meaningful variable names.
- Small focused functions.
- Separation of business logic and HTTP logic.
- Centralized validation.
- Consistent error handling.
- No hardcoded credentials.
- No hardcoded business pricing.
- Reusable shared utilities.
- Avoid unnecessary dependencies.

## 14. Definition of Done

A feature is considered complete when:

- Requirements are implemented.
- Business rules are validated.
- Relevant tests pass.
- Type checking passes.
- Linting passes.
- Security requirements are satisfied.
- Documentation is updated.
- Changes are committed.
- No unresolved critical defects remain.

## 15. Current Status

Current phase: Phase 1.

Current milestone: Day 1 documentation completion.

Application implementation begins with
frontend initialization on Day 2.

## 16. Development Log

### 2026-11-28 — Day 1

Completed:

- Development environment verification.
- Node.js LTS configuration.
- pnpm monorepo initialization.
- Turborepo installation.
- TypeScript and ESLint configuration.
- Prettier configuration.
- Environment variable protection.
- Initial GitHub synchronization.

Issues encountered:

- Node.js PATH conflict.
- Security warning for eslint-config-prettier.
- TypeScript 7 incompatibility with typescript-eslint.

Resolutions:

- Removed conflicting standalone Node.js PATH entry.
- Excluded optional eslint-config-prettier dependency.
- Pinned TypeScript to version 6.0.3.

Pending:

- Documentation commit.
- Application initialization.

## Phase 1 - Day 2: Frontend Initialization

### Completed Tasks

- [x] Initialize public website using React, TypeScript and Vite.
- [x] Initialize administrator dashboard.
- [x] Configure frontend workspace packages.
- [x] Configure centralized TypeScript inheritance.
- [x] Configure centralized ESLint rules.
- [x] Integrate React Hooks and React Refresh linting.
- [x] Install and configure Tailwind CSS v4.
- [x] Define preliminary GoodShotClub design tokens.
- [x] Create initial public website interface.
- [x] Create initial administrator dashboard interface.
- [x] Remove default Vite branding and template assets.
- [x] Configure application HTML metadata.
- [x] Run both applications simultaneously.
- [x] Verify Hot Module Replacement.
- [x] Verify Prettier formatting.
- [x] Verify TypeScript compilation.
- [x] Verify ESLint checks.
- [x] Verify production builds.
- [x] Verify Turborepo local caching.
- [x] Perform dependency security audit.
- [x] Confirm responsive browser testing.
- [x] Commit and push Day 2 changes.

### Frontend Technology Versions

| Technology   | Version |
| ------------ | ------- |
| React        | 19.3.1  |
| React DOM    | 19.3.1  |
| TypeScript   | 6.0.3   |
| Vite         | 8.4.0   |
| Tailwind CSS | 4.3.5   |
| ESLint       | 10.16.0 |
| Turborepo    | 2.11.13 |
| pnpm         | 10.10.0 |

### Application Ports

| Application     | Development | Preview |
| --------------- | ----------- | ------- |
| Public website  | 5173        | 4173    |
| Admin dashboard | 5174        | 4174    |

Both applications use strict port configuration.

### Design Decisions

- Premium dark theme with gold accents.
- Preliminary design tokens configured through Tailwind CSS.
- Public website currently uses a temporary foundation interface.
- Final public website will combine cinematic sports club
  and modern luxury design principles.
- Actual GoodShotClub photographs will be used for the
  final public website.
- Retain the existing admin dashboard design direction.
- Shared design tokens and reusable UI components will
  eventually be centralized in packages/ui.

### Verification Results

- TypeScript: 2 successful tasks.
- ESLint: 2 successful tasks.
- Production build: 2 successful tasks.
- Dependency audit: No known vulnerabilities reported.
- Hot Module Replacement: Verified in both applications.
- Local caching: All six tasks retrieved from cache
  during the repeated verification run.

### Performance Benchmarks

| Task      | First Run | Fully Cached Run |
| --------- | --------- | ---------------- |
| Typecheck | 3.683s    | 49ms             |
| Lint      | 5.707s    | 48ms             |
| Build     | 5.100s    | 58ms             |

The first verification run included partial cache hits
for typecheck and lint.

### Issues Encountered

#### pnpm Lockfile Warning

A recurring lockfile-only warning appeared during dependency
installation. Configuration checks did not indicate explicitly
enabled lockfile-only mode.

Dependency listing, module imports and production builds
passed successfully. The exact warning cause remains
unconfirmed and is not currently blocking development.

#### Vite Port Conflict

Both frontend applications attempted to use port 5174.

The issue was resolved by restoring the intended development
ports:

- Public website: 5173
- Admin dashboard: 5174

### Pending Features

- Final public website design.
- Application routing.
- Shared UI component library.
- Backend API integration.
- Administrator authentication and authorization.
- Dynamic dashboard statistics.
- Booking and membership functionality.
- Automated frontend testing.

### Next Development Session

## Phase 1 — Day 3: Backend Foundation

**Implementation date:** December 2, 2026

**Implementation status:** Completed

**Repository synchronization:** Pending

### Objectives

Establish a maintainable, secure, and extensible backend application foundation for the GoodShotClub platform.

The backend foundation prepares the application for future database connectivity, authentication, booking management, membership management, payment processing, tournaments, and administrative operations.

### Completed Implementation

- [x] Initialize the backend workspace package.
- [x] Install backend production and development dependencies.
- [x] Configure TypeScript and native ECMAScript modules.
- [x] Establish the modular monolith directory structure.
- [x] Implement runtime environment validation using Zod.
- [x] Configure Express application initialization.
- [x] Separate Express application configuration from HTTP server initialization.
- [x] Configure Helmet security middleware.
- [x] Configure CORS origin allowlisting.
- [x] Configure request body and URL-encoded parameter limits.
- [x] Configure HTTP server timeouts.
- [x] Implement structured application logging using Pino.
- [x] Implement HTTP request logging using Pino HTTP.
- [x] Implement server-generated request identifiers.
- [x] Configure sensitive logging field redaction.
- [x] Implement reusable application error classes.
- [x] Implement centralized error handling.
- [x] Implement unknown route handling.
- [x] Implement standardized API response utilities.
- [x] Implement pagination validation and metadata utilities.
- [x] Implement application health endpoints.
- [x] Implement liveness and readiness endpoints.
- [x] Implement graceful shutdown handling.
- [x] Verify development and production-mode execution.
- [x] Resolve the reported critical dependency vulnerability.
- [x] Harden pagination validation against unsafe offsets.
- [x] Complete final monorepo verification.
- [x] Create backend application documentation.

### Backend Technology Versions

| Technology     | Version |
| -------------- | ------- |
| Node.js        | 24.22.3 |
| pnpm           | 10.10.0 |
| TypeScript     | 6.0.3   |
| Turborepo      | 2.11.13 |
| Express        | 5.3.0   |
| CORS           | 2.8.6   |
| Helmet         | 8.3.0   |
| dotenv         | 18.0.10 |
| Zod            | 4.6.7   |
| Pino           | 10.4.0  |
| Pino HTTP      | 11.0.0  |
| Pino Pretty    | 13.2.0  |
| tsx            | 4.23.15 |
| ESLint         | 10.16.0 |
| @types/express | 5.0.6   |
| @types/cors    | 2.8.19  |

The committed lockfile records the resolved dependency versions.

### Workspace Applications

| Application       | Workspace package   | Local port     | Status      |
| ----------------- | ------------------- | -------------- | ----------- |
| Public website    | @goodshotclub/web   | 5173           | Initialized |
| Admin dashboard   | @goodshotclub/admin | 5174           | Initialized |
| Backend API       | @goodshotclub/api   | 5000           | Initialized |
| Background worker | Not initialized     | Not applicable | Pending     |

### Backend Development Workflow

Start all initialized workspace applications:

```bash
pnpm dev
```

Start only the backend:

```bash
pnpm --filter @goodshotclub/api dev
```

Compile the backend:

```bash
pnpm --filter @goodshotclub/api build
```

Run the compiled backend:

```bash
pnpm --filter @goodshotclub/api start
```

Verify backend TypeScript types:

```bash
pnpm --filter @goodshotclub/api typecheck
```

Run backend lint checks:

```bash
pnpm --filter @goodshotclub/api lint
```

### Development Server Compatibility

The initial backend development command used tsx watch mode.

During integrated monorepo verification, the backend failed to start reliably when launched through Turborepo, although standalone execution succeeded.

The development command was changed to:

```bash
node --watch --import tsx src/server.ts
```

This configuration successfully started the backend alongside the public website and admin dashboard.

Automatic server restart following source file changes was also verified.

The exact root cause of the original watcher behavior was not conclusively established. The current configuration is a verified workaround.

Additional dependency-triggered watcher restarts were observed and should be monitored during future development.

### Available API Endpoints

| Method | Endpoint               | Purpose                             |
| ------ | ---------------------- | ----------------------------------- |
| GET    | `/`                    | API welcome and version information |
| GET    | `/api/v1/health`       | Application health information      |
| GET    | `/api/v1/health/live`  | Process liveness                    |
| GET    | `/api/v1/health/ready` | Application readiness               |

The current health implementation does not verify MongoDB or Redis connectivity.

Both dependencies are reported as `not_configured` until their respective integrations are implemented.

### Backend Security Configuration

| Configuration                  | Current value      |
| ------------------------------ | ------------------ |
| JSON request body limit        | 100 KB             |
| URL-encoded request body limit | 100 KB             |
| URL-encoded parameter limit    | 100                |
| CORS preflight cache duration  | 600 seconds        |
| HTTP request timeout           | 30 seconds         |
| HTTP headers timeout           | 15 seconds         |
| HTTP keep-alive timeout        | 5 seconds          |
| Graceful shutdown timeout      | 30 seconds         |
| Production HSTS maximum age    | 31,536,000 seconds |

HTTP request timeouts restrict request reception and do not establish a universal execution deadline for business operations.

Production HTTPS, authentication, authorization, rate limiting, and additional security controls remain pending.

### Pagination Configuration

| Configuration             | Value   |
| ------------------------- | ------- |
| Default page              | 1       |
| Default page limit        | 10      |
| Maximum page limit        | 100     |
| Maximum pagination offset | 100,000 |

Pagination validation rejects invalid input types, non-positive integers, invalid numeric strings, unsafe offsets, and offsets exceeding the configured maximum.

The maximum pagination offset is a provisional application-level safeguard. Cursor-based pagination may be introduced for large datasets when required.

### Dependency Security Remediation

During dependency verification, pnpm reported a critical vulnerability affecting cross-spawn version 7.0.6.

The affected dependency was introduced through ESLint 10.16.0.

ESLint's declared dependency range permitted the patched cross-spawn version 7.1.0.

A scoped override was added to the root package configuration:

```json
{
  "pnpm": {
    "overrides": {
      "eslint@10.16.0>cross-spawn": "7.1.0"
    }
  }
}
```

The remediation was verified through:

- Dependency hierarchy inspection.
- Patched dependency installation.
- Dependency security auditing.
- ESLint execution.
- TypeScript execution.
- Workspace type checking.
- Workspace lint checks.
- Workspace production builds.
- Frozen lockfile installation.

The final dependency audit reported no known vulnerabilities.

Security advisory:

https://github.com/advisories/GHSA-ghv9-86vm-4v8m

The scoped override should be reviewed during future ESLint upgrades.

### Dependency Installation Policy

The workspace continues to use pnpm 10.10.0.

The esbuild installation script remains blocked by the package manager.

TypeScript execution and frontend production builds succeeded in the existing local installation.

A clean installation on an independent machine or CI runner remains necessary to verify whether additional build-script approval is required.

Dependency installation scripts must not be approved indiscriminately.

### Final Verification Results

| Verification                        | Result                       |
| ----------------------------------- | ---------------------------- |
| Workspace formatting                | Passed                       |
| Workspace type checking             | 3/3 successful               |
| Workspace lint checks               | 3/3 successful               |
| Workspace production builds         | 3/3 successful               |
| Local Turborepo caching             | 9/9 cache hits               |
| Pagination regression assertions    | 17/17 passed                 |
| Dependency security audit           | No known vulnerabilities     |
| Frozen lockfile installation        | Passed in existing workspace |
| Temporary verification file cleanup | Passed                       |
| Temporary route cleanup             | Passed                       |
| Environment file protection         | Passed                       |
| Git whitespace verification         | Passed                       |

### Turborepo Performance

The following measurements were recorded during final local monorepo verification.

| Task      | Forced execution | Cached execution |
| --------- | ---------------- | ---------------- |
| Typecheck | 8.482 seconds    | 0.141 seconds    |
| Lint      | 7.540 seconds    | 0.140 seconds    |
| Build     | 9.923 seconds    | 0.301 seconds    |
| Total     | 25.945 seconds   | 0.582 seconds    |

All nine task executions succeeded during forced execution.

All nine task results were subsequently retrieved from the local Turborepo cache.

Remote caching remains disabled.

These measurements represent a local development observation and are not guaranteed performance targets.

### Verification Limitations

The current verification process used manual HTTP requests and temporary automated assertion scripts.

Permanent automated unit and integration test suites have not yet been established.

Pagination regression assertions verified the utility directly. HTTP-level regression coverage remains pending.

Graceful shutdown was verified through local Windows testing and controlled signal simulation. Native Linux SIGTERM behavior remains to be verified.

The application has not yet been deployed to a production environment.

### Remaining Foundation Work

- [ ] Initialize shared workspace packages.
- [ ] Initialize the background worker application.
- [ ] Configure MongoDB connectivity.
- [ ] Configure Redis connectivity.
- [ ] Establish local infrastructure configuration.
- [ ] Integrate dependency-aware readiness checks.
- [ ] Integrate database and Redis shutdown cleanup.
- [ ] Implement owner authentication and authorization.
- [ ] Implement configurable two-factor authentication.
- [ ] Establish permanent automated testing infrastructure.
- [ ] Configure GitHub Actions continuous integration.
- [ ] Verify independent clean dependency installation.
- [ ] Establish production deployment configuration.

The backend foundation is implemented, but the application is not yet ready for production launch.

## Day 4 — Local Database Infrastructure

**Implementation date:** December 19–20, 2026

### Infrastructure versions

| Component     | Version |
| ------------- | ------- |
| MongoDB       | 8.0.40  |
| MongoDB Shell | 2.14.4  |
| Redis         | 7.4.12  |
| Mongoose      | 9.13.6  |
| ioredis       | 5.11.1  |

### Start local infrastructure

Execute from the monorepo root:

```powershell
docker compose -f infrastructure/docker/compose.yaml up -d
docker compose -f infrastructure/docker/compose.yaml ps
```

### First-time MongoDB replica set initialization

Open the MongoDB shell:

```powershell
docker exec -it goodshotclub-mongodb mongosh
```

Initialize the replica set only when using a fresh, uninitialized MongoDB volume:

```javascript
rs.initiate({
  _id: 'rs0',
  members: [{ _id: 0, host: 'localhost:27017' }],
});
```

Verify primary availability:

```javascript
db.hello().isWritablePrimary;
```

Expected result: `true`.

Exit the MongoDB shell before executing additional PowerShell commands.

### Environment configuration

Configure the root `.env` file with the local database connection strings:

```dotenv
MONGODB_URI=mongodb://localhost:27017/goodshotclub?replicaSet=rs0&directConnection=true
REDIS_URL=redis://127.0.0.1:6379
```

The root `.env` file must remain ignored by Git. Use `.env.example` as the tracked configuration template.

### Start the development environment

```powershell
pnpm dev
```

To start only the API:

```powershell
pnpm --filter @goodshotclub/api dev
```

### Stop local infrastructure

```powershell
docker compose -f infrastructure/docker/compose.yaml stop
```

Named Docker volumes preserve database data across normal container restarts.

Do not use `docker compose down -v` unless permanent deletion of local infrastructure data is explicitly intended.

### Development limitations

- MongoDB uses a single-node replica set.
- MongoDB and Redis are accessible through loopback-bound host ports.
- Local database authentication is disabled.
- Docker images use release-series tags rather than immutable digests.
- The current replica set hostname is intended for an API running on the host machine.
- This configuration is not suitable for direct production deployment.

## Owner Account Provisioning

The owner account is provisioned through the internal API CLI.

Run from the repository root:

    pnpm --filter @goodshotclub/api owner:create

The command accepts owner provisioning data as JSON through standard input.

Use secure PowerShell input to collect passwords.
Do not place passwords directly in terminal command arguments,
source code or committed configuration files.

Only one owner account can exist.

### Authentication Environment Variables

| Variable                | Purpose                      |
| ----------------------- | ---------------------------- |
| JWT_ACCESS_SECRET       | Access token signing secret  |
| JWT_REFRESH_SECRET      | Refresh token signing secret |
| JWT_ACCESS_TTL_SECONDS  | Access token lifetime        |
| JWT_REFRESH_TTL_SECONDS | Refresh token lifetime       |

Access and refresh signing secrets must be independently generated
64-byte random values represented as hexadecimal strings.

Default token lifetimes:

- Access token: 900 seconds.
- Refresh token: 604800 seconds.

Environment secrets must remain in the ignored local .env file.

### Local Authentication Testing

The API runs on http://localhost:5000.

The admin application runs on http://localhost:5174.

Authentication mutation requests must include:

- Origin: http://localhost:5174
- X-CSRF-Protection: 1

PowerShell WebRequestSession objects may retain previously supplied
HTTP headers. Use isolated sessions when testing missing headers.

Do not print authentication cookies, JWT values or password hashes.

Redis login rate limiting keys should expire naturally after testing.

## Club Provisioning

After starting MongoDB and Redis and building the
shared packages, initialize the club configuration
and initial resource inventory.

From the repository root:

    pnpm --filter @goodshotclub/api club:provision

The provisioning command:

- Ensures required database indexes exist.
- Initializes missing club configuration.
- Creates missing initial resources.
- Preserves existing resource records.
- Preserves existing club configuration.
- Skips previously provisioned resource codes.
- Disconnects from MongoDB after execution.

The command can be executed repeatedly in sequence.

Run provisioning as a single administrative process.

Verify the configured database environment before
executing the command.

Initial resource pricing is intentionally unset.

The owner must configure actual pricing and activate
resources before they become publicly available.

### Resource and club configuration development

Shared domain definitions:

    packages/shared/src/constants/
    packages/shared/src/types/

Validation schemas:

    packages/validation/src/resource/
    packages/validation/src/club/

Backend modules:

    apps/api/src/modules/resource/
    apps/api/src/modules/club/

Provisioning script:

    apps/api/src/scripts/provision-club.ts

## Day 7 - Booking Engine

Status: Implemented and integration-tested in development.

Completed:

- Shared booking and reservation domain types.
- Booking request validation.
- Asia/Kolkata timezone utilities.
- Booking, reservation, and resource lock models.
- Booking policy enforcement.
- Resource availability calculation.
- Server-side booking pricing.
- Transactional online and offline booking creation.
- Double booking prevention.
- Public and admin booking endpoints.
- Booking filtering and pagination.
- Integration and concurrency verification.

The original club resources remain inactive until actual
hourly pricing is confirmed by the owner.

Current development policy defaults:

- Minimum booking duration: 60 minutes.
- Slot interval: 60 minutes.
- Advance booking window: 7 days.
- Pending booking expiration: 15 minutes.

The advance booking window and pending expiration defaults
remain provisional and owner-configurable.

### Next Development Milestone

Day 8 - Booking Lifecycle and Walk-in Management

- Owner booking approval.
- Booking rejection and cancellation.
- Automatic pending booking expiration.
- Reservation release and confirmation.
- Walk-in session management.
- Booking lifecycle consistency and concurrency tests.

## Day 8 — Booking Lifecycle and Walk-in Management

### Development Objectives

Implement the complete booking lifecycle, automatic pending booking expiration, transactional walk-in management, billing calculations and shared resource occupancy protection.

### Implementation Checklist

- [x] Development environment and database baseline verification.
- [x] Centralized booking lifecycle rules.
- [x] Booking lifecycle request validation.
- [x] Transactional booking approval.
- [x] Booking rejection and cancellation.
- [x] Automatic pending booking expiration.
- [x] Booking start, completion and no-show transitions.
- [x] Walk-in shared constants, types and validation.
- [x] Walk-in database model and indexes.
- [x] Transactional walk-in creation.
- [x] Walk-in completion and billing calculations.
- [x] Administrative endpoints and expiration scheduler.
- [x] Consolidated regression testing and environment cleanup.
- [ ] Documentation review, Git commit and remote verification.

### Major Deliverables

- Complete booking state machine.
- Transactional booking lifecycle services.
- Shared booking and walk-in resource locking.
- Cross-module occupancy validation.
- Automatic booking expiration scheduler.
- Walk-in creation and completion endpoints.
- Walk-in filtering and pagination.
- Actual duration and billable duration calculations.
- Pricing snapshot preservation.
- Club settings immutable field validation fix.
- Connection-first database model initialization.
- Startup and shutdown lifecycle improvements.

### Verification Summary

| Metric                               |  Result |
| ------------------------------------ | ------: |
| Completed test batches               |      15 |
| Passed assertions                    | 441/441 |
| Successful monorepo tasks            |   17/17 |
| Database consistency issues detected |       0 |
| Isolated test databases removed      |       2 |

The original development database retained its expected baseline counts.

### Business Rules Pending Confirmation

- Walk-in billing increments and minimum charge.
- Booking grace period.
- Cancellation and refund policies.
- No-show charges.
- Discount and promotional policies.
- Final resource hourly pricing.

The currently implemented hourly walk-in rounding policy is provisional.

### Technical Debt and Production Readiness

- Persistent automated regression tests.
- Formal coverage reporting.
- Production index provisioning.
- Production-scale concurrency testing.
- Public booking rate limiting and idempotency improvements.
- Booking-aware resource configuration changes.
- Dedicated background worker infrastructure.
- Production monitoring and deployment verification.

### Proposed Day 8 Commit

```text
feat(booking): implement booking lifecycle and transactional walk-in management
```

Day 8 is considered complete after documentation review, successful Git commit, remote push and clean working tree verification.

## Day 9 — Customer Management, Payments and Revenue

### Planned Objectives

1. Implement customer data management without mandatory public registration.
2. Normalize customer identity and phone numbers.
3. Associate booking and walk-in records with customer profiles.
4. Provide customer search and paginated retrieval.
5. Provide customer booking and walk-in history.
6. Implement manual payment recording.
7. Support cash and UPI payment methods.
8. Maintain payment status and outstanding balances.
9. Implement transactional payment consistency.
10. Provide daily and monthly revenue summaries.
11. Expose owner-only financial reporting endpoints.
12. Validate financial calculations and payment workflows.
13. Update technical documentation.
14. Complete Git commit and remote verification.

### MVP Scope

The immediate priority is a functional club management system with reliable booking, walk-in, customer and manual payment workflows.

Online payment gateway integration, automated WhatsApp messaging, advanced financial reporting, membership enhancements and tournament management remain subject to the accelerated MVP schedule.
