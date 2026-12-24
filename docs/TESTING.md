# GoodShotClub — Testing Strategy

## 1. Testing Objectives

- Verify business functionality.
- Prevent booking conflicts.
- Protect financial integrity.
- Detect security vulnerabilities.
- Validate customer experience.
- Prevent regressions.
- Verify production reliability.

## 2. Testing Technologies

| Testing Type        | Tool                  |
| ------------------- | --------------------- |
| Unit Testing        | Vitest                |
| Integration Testing | Vitest, Supertest     |
| Frontend Testing    | React Testing Library |
| End-to-End Testing  | Playwright            |
| API Manual Testing  | Postman               |
| Load Testing        | k6                    |
| Security Testing    | OWASP ZAP             |
| Dependency Auditing | pnpm audit            |

These tools will be configured during development.

## 3. Testing Architecture

```text
tests/
├── e2e/
├── integration/
├── load/
├── security/
├── fixtures/
└── helpers/
```

Module-specific unit tests may be stored
alongside their source code.

## 4. Unit Testing

Unit tests verify isolated business logic.

Examples:

- Booking duration calculations.
- Slot availability calculations.
- Reservation overlap detection.
- Pricing calculations.
- Discount calculations.
- Refund calculations.
- Membership benefit calculations.
- Invoice calculations.
- Phone number normalization.
- Tournament score validation.

## 5. Integration Testing

Integration tests verify communication
between application components.

Examples:

- API and MongoDB.
- MongoDB transactions.
- API and Redis.
- BullMQ worker execution.
- Authentication middleware.
- Payment webhook processing.
- Reservation creation.
- Membership benefit redemption.

Integration tests must use isolated test data.

Transaction tests require a MongoDB replica set.

## 6. End-to-End Testing

End-to-end tests verify complete user journeys.

### Guest Booking Journey

1. Open public website.
2. Select gaming resource.
3. Select available slot.
4. Enter customer information.
5. Submit booking.
6. Receive booking reference.
7. Administrator approves booking.
8. Verify confirmed booking status.

### Administrator Journey

1. Open admin dashboard.
2. Enter credentials.
3. Complete two-factor authentication.
4. View dashboard.
5. Manage booking.
6. Start session.
7. End session.
8. Record payment.
9. Generate invoice.

### Membership Journey

1. Select membership plan.
2. Submit application.
3. Complete payment.
4. Administrator approves application.
5. Membership becomes active.
6. Generate membership card.
7. Redeem applicable benefit.

## 7. Authentication Test Cases

| ID      | Scenario                  | Expected Result         |
| ------- | ------------------------- | ----------------------- |
| AUTH-01 | Valid login               | Authentication succeeds |
| AUTH-02 | Invalid password          | Login rejected          |
| AUTH-03 | Repeated failed attempts  | Protection activates    |
| AUTH-04 | Missing access token      | Request rejected        |
| AUTH-05 | Expired access token      | Request rejected        |
| AUTH-06 | Valid refresh token       | Session refreshed       |
| AUTH-07 | Revoked refresh token     | Request rejected        |
| AUTH-08 | Invalid 2FA code          | Login rejected          |
| AUTH-09 | Valid 2FA code            | Login succeeds          |
| AUTH-10 | Public admin registration | Not permitted           |

## 8. Booking Test Cases

| ID    | Scenario                        | Expected Result                                 |
| ----- | ------------------------------- | ----------------------------------------------- |
| BK-01 | Available slot                  | Booking created                                 |
| BK-02 | Already reserved slot           | Booking rejected                                |
| BK-03 | Booking outside operating hours | Rejected                                        |
| BK-04 | Invalid duration                | Rejected                                        |
| BK-05 | Concurrent booking requests     | Only valid non-conflicting reservations succeed |
| BK-06 | Administrator approval          | Booking confirmed                               |
| BK-07 | Administrator rejection         | Reservation released                            |
| BK-08 | Pending booking expires         | Reservation released                            |
| BK-09 | Confirmed booking expiry job    | Booking remains confirmed                       |
| BK-10 | Maintenance conflict            | Booking rejected                                |
| BK-11 | Tournament conflict             | Booking rejected                                |
| BK-12 | Cancellation approved           | Reservation released                            |
| BK-13 | Invalid tracking credentials    | Access rejected                                 |
| BK-14 | Adjacent non-overlapping slots  | Both accepted                                   |
| BK-15 | Reschedule to occupied slot     | Rejected                                        |
| BK-16 | Duplicate approval request      | No duplicate side effects                       |

## 9. Session Test Cases

- Start available resource session.
- Reject session on occupied resource.
- Reject conflicting walk-in session.
- Extend session when available.
- Reject extension conflicting with next booking.
- Calculate billable duration correctly.
- Apply configured rounding rules.
- Add refreshments.
- Apply eligible membership benefits.
- End session and release resource.
- Prevent duplicate settlement.
- Support anonymous walk-in session.

## 10. Payment Test Cases

| ID     | Scenario                             | Expected Result            |
| ------ | ------------------------------------ | -------------------------- |
| PAY-01 | Valid payment verification           | Payment recorded           |
| PAY-02 | Invalid payment signature            | Rejected                   |
| PAY-03 | Manipulated client amount            | Rejected                   |
| PAY-04 | Duplicate webhook                    | No duplicate payment       |
| PAY-05 | Failed payment                       | Failure recorded           |
| PAY-06 | Out-of-order webhook                 | Valid state preserved      |
| PAY-07 | Full refund                          | Correct refund recorded    |
| PAY-08 | Partial refund                       | Correct balance maintained |
| PAY-09 | Excessive refund                     | Rejected                   |
| PAY-10 | Concurrent refund requests           | Refund limit preserved     |
| PAY-11 | Provider timeout                     | Reconciliation initiated   |
| PAY-12 | Booking deposit plus session payment | Revenue not double-counted |

## 11. Membership Test Cases

- Create valid membership plan.
- Apply for membership.
- Reject invalid application.
- Approve verified membership.
- Prevent unpaid activation where payment is required.
- Validate active membership.
- Reject expired membership benefit.
- Enforce usage limits.
- Prevent concurrent duplicate benefit redemption.
- Verify QR membership card.
- Reject invalid or revoked QR token.
- Renew membership.
- Expire membership.
- Hide non-consenting public profiles.
- Remove expired profiles from active directory.

## 12. Tournament Test Cases

- Register participant.
- Enforce participant limits.
- Prevent duplicate registrations.
- Validate registration deadline.
- Generate single elimination fixtures.
- Generate double elimination fixtures.
- Generate round robin fixtures.
- Calculate league standings.
- Handle byes.
- Validate match scores.
- Progress winners correctly.
- Record score corrections.
- Prevent resource scheduling conflicts.
- Publish tournament results.

## 13. CRM Test Cases

- Create customer from online booking.
- Create optional walk-in customer.
- Allow anonymous walk-in.
- Normalize phone numbers.
- Prevent duplicate customer profiles.
- Protect verified customer details.
- Calculate visit history.
- Calculate customer spending.
- Account for refunds.
- Restrict customer data to administrator.
- Export authorized customer information.

## 14. Broadcast Test Cases

- Create campaign.
- Preview eligible recipients.
- Send test message.
- Schedule campaign.
- Prevent duplicate recipient jobs.
- Exclude customers without marketing consent.
- Recheck consent before delivery.
- Respect unsubscribe requests.
- Respect provider rate limits.
- Retry temporary failures.
- Avoid retrying permanent failures.
- Reconcile ambiguous provider acceptance.
- Track delivery status.
- Cancel unsent messages.
- Finalize campaign statistics.

## 15. Financial Reporting Tests

- Daily revenue calculations.
- Monthly revenue calculations.
- Custom date-range calculations.
- Cash and UPI totals.
- Online payment totals.
- Refund deductions.
- Partial payment calculations.
- Expense calculations.
- Recurring expense deduplication.
- Invoice reconciliation.
- PDF report generation.
- Excel report generation.

## 16. Background Job Tests

- Scheduled job execution.
- Delayed job execution.
- Retry behavior.
- Duplicate event processing.
- Worker restart recovery.
- Redis interruption recovery.
- Outbox publication recovery.
- Failed job monitoring.
- Booking expiry after downtime.
- Membership expiry after downtime.

## 17. Security Testing

Test against relevant OWASP risks.

Areas:

- Broken access control.
- Authentication failures.
- NoSQL injection.
- Cross-site scripting.
- Cross-site request forgery.
- Insecure direct object references.
- Mass assignment.
- Unrestricted file uploads.
- Sensitive information exposure.
- Rate limit bypass.
- Webhook signature bypass.
- Dependency vulnerabilities.
- Secret leakage.
- Unauthorized socket room access.

Security testing must be performed only
against authorized project environments.

## 18. Performance Testing

Proposed targets:

- Routine API p95 below 500 ms.
- Public website LCP at or below 2.5 seconds
  at the 75th percentile.
- No double booking under concurrent requests.
- Reliable queue processing under expected load.

Test scenarios:

- Concurrent availability requests.
- Concurrent booking creation.
- Dashboard analytics requests.
- Large customer searches.
- Broadcast processing.
- Report generation.
- Simultaneous tournament updates.

Targets must be validated against realistic
workloads and deployment resources.

## 19. Accessibility Testing

Target WCAG 2.2 AA.

Verify:

- Keyboard navigation.
- Visible focus indicators.
- Form labels.
- Accessible error messages.
- Color contrast.
- Screen reader compatibility.
- Dialog accessibility.
- Responsive layouts.
- Reduced motion preferences.

## 20. Backup and Recovery Testing

- Verify database backup completion.
- Restore backup into isolated environment.
- Verify booking records.
- Verify payment records.
- Verify membership records.
- Verify invoice references.
- Verify media recovery.
- Reconcile external payment records.
- Measure recovery duration.

## 21. Test Coverage

Proposed coverage target:

- At least 90% line coverage for critical
  reservation and financial business logic.

Coverage is not a replacement for
meaningful business scenario testing.

## 22. CI Testing Pipeline

Planned sequence:

1. Checkout repository.
2. Configure Node.js and pnpm.
3. Install frozen dependencies.
4. Run formatting checks.
5. Run linting.
6. Run type checking.
7. Run unit tests.
8. Run integration tests.
9. Build applications.
10. Run applicable end-to-end tests.
11. Publish test reports.

## 23. Testing Environments

- Local development.
- Isolated automated test environment.
- Staging.
- Production smoke testing.

Production customer information must not
be copied into insecure test environments.

## 24. Release Acceptance Criteria

- Critical business tests pass.
- No unresolved critical security defects.
- Reservation concurrency tests pass.
- Financial reconciliation tests pass.
- Backup restoration is verified.
- Performance targets are evaluated.
- Owner acceptance testing is completed.

## 25. Current Testing Status

Completed:

- Development environment verification.
- Docker execution verification.
- ESLint configuration verification.
- Prettier formatting verification.
- Dependency security audit.
- Git secret exclusion verification.

Pending:

- Application-level unit tests.
- Integration tests.
- End-to-end tests.
- Load tests.
- Security tests.
- Production acceptance tests.

No application functionality is currently
claimed as tested or production-ready.

## Phase 1 — Day 3: Backend Foundation Verification

**Verification date:** December 2, 2026

**Implementation commit:** 40d835f

**Verification status:** Passed for the defined Day 3 scope

### 1. Testing Objectives

The Day 3 verification process validates the correctness, stability, security, and maintainability of the backend application foundation.

The verification scope includes:

- Backend application initialization.
- Runtime environment validation.
- Development and production-mode execution.
- HTTP security configuration.
- Cross-origin resource sharing.
- Structured logging.
- Request identification.
- Centralized error handling.
- Standardized API responses.
- Pagination validation.
- Application health monitoring.
- Graceful shutdown.
- Dependency security.
- Monorepo compatibility.

The current verification process combines manual HTTP requests, temporary automated assertion scripts, command-line checks, and application log inspection.

Permanent automated test suites will be established during the formal testing infrastructure stage.

### 2. Testing Environment

| Component                          | Version or configuration |
| ---------------------------------- | ------------------------ |
| Operating system                   | Windows                  |
| Terminal                           | PowerShell               |
| Node.js                            | 24.22.3                  |
| pnpm                               | 10.10.0                  |
| TypeScript                         | 6.0.3                    |
| Turborepo                          | 2.11.13                  |
| Express                            | 5.3.0                    |
| ESLint                             | 10.16.0                  |
| Public website port                | 5173                     |
| Admin dashboard port               | 5174                     |
| Backend API port                   | 5000                     |
| Temporary verification server port | 5001                     |

MongoDB and Redis were not connected during Day 3 verification.

### 3. Environment Configuration Verification

| Test case                          | Expected result                 | Result |
| ---------------------------------- | ------------------------------- | ------ |
| Valid environment configuration    | Application configuration loads | Passed |
| Invalid port                       | Configuration rejected          | Passed |
| Invalid runtime environment        | Configuration rejected          | Passed |
| Invalid timezone                   | Configuration rejected          | Passed |
| External environment override      | External value takes precedence | Passed |
| Configuration immutability         | Configuration object is frozen  | Passed |
| Sensitive configuration protection | Invalid values are not printed  | Passed |
| Environment file Git protection    | Actual .env file ignored        | Passed |
| Environment template tracking      | .env.example tracked            | Passed |

Environment configuration validation prevents application initialization when required configuration is invalid.

### 4. Application Startup Verification

| Test case                              | Expected result                        | Result |
| -------------------------------------- | -------------------------------------- | ------ |
| Standalone backend development startup | API starts successfully                | Passed |
| Integrated monorepo startup            | All three applications start           | Passed |
| Backend source file modification       | Development server restarts            | Passed |
| Compiled backend startup               | Application starts successfully        | Passed |
| Port conflict                          | Startup fails with appropriate logging | Passed |
| Production-mode execution              | Structured JSON logging enabled        | Passed |

The initial tsx watch command did not reliably start the backend through Turborepo.

The development command was changed to:

```bash
node --watch --import tsx src/server.ts
```

Integrated startup and automatic restart were successfully verified after this change.

The original watcher issue was not conclusively diagnosed.

### 5. HTTP Endpoint Verification

| Method | Endpoint                           | Expected status | Result |
| ------ | ---------------------------------- | --------------- | ------ |
| GET    | `/`                                | 200             | Passed |
| GET    | `/api/v1/health`                   | 200             | Passed |
| GET    | `/api/v1/health/live`              | 200             | Passed |
| GET    | `/api/v1/health/ready`             | 200             | Passed |
| GET    | `/api/v1/unknown`                  | 404             | Passed |
| GET    | `/__test/conflict` after cleanup   | 404             | Passed |
| GET    | `/__test/pagination` after cleanup | 404             | Passed |
| POST   | `/__test/created` after cleanup    | 404             | Passed |

All permanent endpoints responded successfully during local verification.

Temporary verification routes were removed from the application.

### 6. HTTP Security Verification

| Test case                     | Expected result                   | Result |
| ----------------------------- | --------------------------------- | ------ |
| Helmet security headers       | Security headers present          | Passed |
| Express identification header | X-Powered-By absent               | Passed |
| Production HSTS               | Strict-Transport-Security present | Passed |
| Content Security Policy       | CSP header present                | Passed |
| Content type protection       | X-Content-Type-Options present    | Passed |
| Frame protection              | X-Frame-Options present           | Passed |
| Oversized JSON payload        | HTTP 413                          | Passed |
| Health response caching       | Cache-Control: no-store           | Passed |

Production HSTS configuration was verified through response headers.

Actual HTTPS termination and reverse proxy security remain untested.

The security header checks do not constitute a complete penetration test.

### 7. CORS Verification

| Test case                   | Expected result                         | Result |
| --------------------------- | --------------------------------------- | ------ |
| Public website origin       | Origin permitted                        | Passed |
| Admin dashboard origin      | Origin permitted                        | Passed |
| Unrecognized browser origin | Access-control permission header absent | Passed |
| Allowed preflight request   | Successful preflight response           | Passed |
| Request identifier exposure | X-Request-ID exposed                    | Passed |

Verified local origins:

```text
http://localhost:5173
http://localhost:5174
```

Disallowed browser origins may still receive an HTTP response, but the browser cannot expose that response to the requesting application without the appropriate CORS permission.

CORS verification does not establish authentication or authorization security.

### 8. Structured Logging Verification

| Test case                   | Expected result                           | Result |
| --------------------------- | ----------------------------------------- | ------ |
| Application startup logging | Startup information recorded              | Passed |
| Development logging         | Human-readable output                     | Passed |
| Production logging          | Structured JSON output                    | Passed |
| Successful HTTP request     | Info-level log                            | Passed |
| Client-side HTTP error      | Warning-level log                         | Passed |
| Server-side HTTP error      | Error-level log                           | Passed |
| Request duration            | Recorded in HTTP logs                     | Passed |
| Query string exclusion      | Query parameters omitted from logged path | Passed |
| Password redaction          | Sensitive value redacted                  | Passed |
| Access token redaction      | Sensitive value redacted                  | Passed |
| OTP redaction               | Sensitive value redacted                  | Passed |

Sensitive information redaction was verified for selected configured fields.

Redaction does not guarantee protection for sensitive values logged through arbitrary messages or unconfigured field paths.

### 9. Request Identification Verification

The HTTP logging middleware generates a unique server-side request identifier.

The following correlation checks were performed:

| Test case                    | Expected result                             | Result |
| ---------------------------- | ------------------------------------------- | ------ |
| Successful JSON response     | Request identifier present                  | Passed |
| Error JSON response          | Request identifier present                  | Passed |
| Response header              | X-Request-ID present                        | Passed |
| Response body correlation    | Body identifier matches header              | Passed |
| HTTP log correlation         | Log identifier matches response             | Passed |
| Unexpected error correlation | Application error log matches request       | Passed |
| HTTP 204 response            | Request identifier available through header | Passed |

Request identification provides the foundation for future operational troubleshooting and monitoring.

### 10. Centralized Error Handling Verification

| Test case                     | HTTP status | Error code            | Result |
| ----------------------------- | ----------- | --------------------- | ------ |
| Unknown endpoint              | 404         | ROUTE_NOT_FOUND       | Passed |
| Malformed JSON                | 400         | INVALID_JSON          | Passed |
| Oversized payload             | 413         | PAYLOAD_TOO_LARGE     | Passed |
| Resource conflict             | 409         | CONFLICT              | Passed |
| Unauthorized request          | 401         | UNAUTHORIZED          | Passed |
| Input validation failure      | 422         | VALIDATION_ERROR      | Passed |
| Unexpected synchronous error  | 500         | INTERNAL_SERVER_ERROR | Passed |
| Unexpected asynchronous error | 500         | INTERNAL_SERVER_ERROR | Passed |
| Application not ready         | 503         | SERVICE_UNAVAILABLE   | Passed |

Several error scenarios were exercised through temporary verification routes or a temporary test application.

These checks validate error normalization and response behavior, not completed authentication or business functionality.

Unexpected error responses were verified to exclude original private exception messages and stack traces.

Temporary verification routes and scripts were removed after testing.

### 11. Standardized API Response Verification

| Test case                      | Expected result              | Result |
| ------------------------------ | ---------------------------- | ------ |
| Successful response            | Standard success envelope    | Passed |
| Resource creation              | HTTP 201 response            | Passed |
| Paginated response             | Data and pagination metadata | Passed |
| Validation failure             | Standard error envelope      | Passed |
| Empty response                 | HTTP 204 with no body        | Passed |
| Request identifier consistency | Header and JSON body match   | Passed |

Resource creation, pagination, and empty-response behavior were exercised using temporary verification endpoints.

Permanent business endpoints using these response utilities remain pending.

### 12. Pagination Regression Verification

Pagination utilities were hardened to reject invalid input types, unsafe integer values, and excessive offsets.

Current configuration:

| Configuration             | Value   |
| ------------------------- | ------- |
| Default page              | 1       |
| Default page limit        | 10      |
| Maximum page limit        | 100     |
| Maximum pagination offset | 100,000 |

The following 17 regression assertions were executed against the pagination utilities.

| ID      | Test case                 | Input or scenario                    | Expected result          | Result |
| ------- | ------------------------- | ------------------------------------ | ------------------------ | ------ |
| PAG-001 | Default pagination        | Empty query object                   | Page 1, limit 10, skip 0 | Passed |
| PAG-002 | Numeric strings           | Page "2", limit "20"                 | Skip 20                  | Passed |
| PAG-003 | Numeric values            | Page 3, limit 10                     | Skip 20                  | Passed |
| PAG-004 | Maximum offset            | Page 1001, limit 100                 | Skip 100,000             | Passed |
| PAG-005 | Zero page                 | Page 0                               | Rejected                 | Passed |
| PAG-006 | Negative page             | Page -1                              | Rejected                 | Passed |
| PAG-007 | Decimal page              | Page 1.5                             | Rejected                 | Passed |
| PAG-008 | Excessive limit           | Limit 101                            | Rejected                 | Passed |
| PAG-009 | Boolean page              | Page true                            | Rejected                 | Passed |
| PAG-010 | Array page                | Page ["2"]                           | Rejected                 | Passed |
| PAG-011 | Empty page                | Empty string                         | Rejected                 | Passed |
| PAG-012 | Scientific notation       | Page "1e3"                           | Rejected                 | Passed |
| PAG-013 | Excessive offset          | Page 1002, limit 100                 | Rejected                 | Passed |
| PAG-014 | Unsafe integer offset     | Maximum safe integer page, limit 100 | Rejected                 | Passed |
| PAG-015 | Pagination metadata       | Page 2, limit 10, total 45           | Correct metadata         | Passed |
| PAG-016 | Empty collection metadata | Page 1, limit 10, total 0            | Zero total pages         | Passed |
| PAG-017 | Invalid internal metadata | Page 0, limit 10, total 45           | RangeError               | Passed |

**Regression result: 17 out of 17 assertions passed.**

The final regression assertions verified pagination utilities directly.

Earlier temporary HTTP endpoint checks verified pagination response behavior, but permanent HTTP-level regression coverage for the hardened implementation remains pending.

The maximum offset of 100,000 is provisional and must be reviewed after database query performance testing.

### 13. Health Monitoring Verification

| Test case                        | Expected result         | Result |
| -------------------------------- | ----------------------- | ------ |
| Application health               | HTTP 200, healthy       | Passed |
| Process liveness                 | HTTP 200, alive         | Passed |
| Application readiness            | HTTP 200, ready         | Passed |
| Application uptime               | Increases over time     | Passed |
| Readiness state transition       | Ready to not ready      | Passed |
| Readiness recovery               | Not ready to ready      | Passed |
| Not-ready HTTP response          | HTTP 503                | Passed |
| Liveness while not ready         | HTTP 200                | Passed |
| MongoDB dependency state         | not_configured          | Passed |
| Redis dependency state           | not_configured          | Passed |
| Health response cache protection | Cache-Control: no-store | Passed |

The current health checks verify application-level behavior.

Actual MongoDB and Redis health checks will be introduced during infrastructure integration.

### 14. Graceful Shutdown Verification

Graceful shutdown verification covered normal termination, active request completion, and forced termination.

| Test case                        | Expected result                                   | Result |
| -------------------------------- | ------------------------------------------------- | ------ |
| Normal shutdown                  | Shutdown completes successfully                   | Passed |
| Application readiness transition | Application marked not ready                      | Passed |
| HTTP server shutdown             | Listening port released                           | Passed |
| Restart after shutdown           | Application starts successfully                   | Passed |
| Active request completion        | Existing request allowed to complete              | Passed |
| Shutdown timeout                 | Forced termination after approximately 30 seconds | Passed |
| Controlled successful shutdown   | Exit code 0                                       | Passed |
| Controlled forced shutdown       | Exit code 1                                       | Passed |

A temporary verification server was used to test controlled shutdown behavior with delayed HTTP requests.

The normal controlled shutdown test allowed an active request to complete before process termination.

The forced shutdown test exceeded the configured shutdown timeout and terminated with a failure exit code.

The client did not complete its delayed request successfully during forced shutdown.

Windows console interruption behavior produced platform-specific process exit codes during interactive testing.

Native Linux SIGTERM handling, upgraded connection cleanup, and external dependency cleanup remain pending.

### 15. Dependency Security Verification

A critical vulnerability affecting the cross-spawn dependency was reported during dependency auditing.

The affected dependency was introduced through ESLint 10.16.0.

Security advisory:

https://github.com/advisories/GHSA-ghv9-86vm-4v8m

A scoped pnpm override was introduced to resolve the dependency to version 7.1.0.

```json
{
  "pnpm": {
    "overrides": {
      "eslint@10.16.0>cross-spawn": "7.1.0"
    }
  }
}
```

Verification commands:

```bash
pnpm why cross-spawn -r
pnpm audit
pnpm exec eslint --version
pnpm install --frozen-lockfile
```

| Verification                  | Result                       |
| ----------------------------- | ---------------------------- |
| Patched dependency resolution | Passed                       |
| ESLint compatibility          | Passed                       |
| TypeScript execution          | Passed                       |
| Workspace type checking       | Passed                       |
| Workspace lint checks         | Passed                       |
| Workspace production builds   | Passed                       |
| Frozen lockfile installation  | Passed in existing workspace |
| Final dependency audit        | No known vulnerabilities     |

The final audit result reflects the dependency advisory information available at the time of verification.

It does not guarantee that the application is free from all security vulnerabilities.

The scoped override should be reviewed during future ESLint upgrades.

### 16. Monorepo Quality Verification

The following commands were executed from the repository root:

```bash
pnpm format:check
pnpm exec turbo run typecheck --force
pnpm exec turbo run lint --force
pnpm exec turbo run build --force
```

| Application     | Typecheck | Lint   | Build  |
| --------------- | --------- | ------ | ------ |
| Public website  | Passed    | Passed | Passed |
| Admin dashboard | Passed    | Passed | Passed |
| Backend API     | Passed    | Passed | Passed |

All nine forced workspace tasks completed successfully.

The background worker was not included because its workspace package had not yet been initialized.

### 17. Turborepo Cache Verification

The following commands were executed after successful forced task execution:

```bash
pnpm typecheck
pnpm lint
pnpm build
```

| Task      | Forced execution | Cached execution | Cache hits |
| --------- | ---------------- | ---------------- | ---------- |
| Typecheck | 8.482 seconds    | 0.141 seconds    | 3/3        |
| Lint      | 7.540 seconds    | 0.140 seconds    | 3/3        |
| Build     | 9.923 seconds    | 0.301 seconds    | 3/3        |
| Total     | 25.945 seconds   | 0.582 seconds    | 9/9        |

Local Turborepo caching successfully reused all nine task results.

These measurements are local development observations rather than guaranteed performance targets.

Remote caching remains disabled.

### 18. Temporary Verification Cleanup

The following temporary source files were removed:

```text
apps/api/src/config/env-check.ts
apps/api/src/shutdown-check.ts
apps/api/src/error-check.ts
apps/api/src/pagination-check.ts
```

Associated compiled verification artifacts were also removed.

Final verification confirmed:

- All ten explicitly checked temporary source and compiled artifact paths were absent.
- No temporary `/__test/` route references remained in backend TypeScript source files.
- Previously exposed temporary verification routes returned HTTP 404.
- Temporary environment overrides were removed.
- The actual root environment file remained ignored by Git.
- The environment configuration template remained tracked.

### 19. Git Repository Verification

The backend foundation implementation was committed using:

```text
feat(api): establish secure backend foundation
```

Commit identifier:

```text
40d835f
```

The following repository verification commands were executed:

```bash
git fetch origin
git status
git log -1 --oneline
git rev-list --left-right --count HEAD...origin/main
```

Verification confirmed:

- The active branch was main.
- The local working tree was clean.
- The local implementation commit matched origin/main.
- The local branch was zero commits ahead and zero commits behind the remote branch.

These results describe the backend implementation commit before the subsequent documentation updates.

### 20. Repeatable Backend Verification Commands

Install dependencies:

```bash
pnpm install --frozen-lockfile
```

Start the backend development server:

```bash
pnpm --filter @goodshotclub/api dev
```

Verify backend quality:

```bash
pnpm --filter @goodshotclub/api typecheck
pnpm --filter @goodshotclub/api lint
pnpm --filter @goodshotclub/api build
```

Run the compiled backend:

```bash
pnpm --filter @goodshotclub/api start
```

Verify application endpoints using PowerShell:

```powershell
Invoke-RestMethod -Uri "http://localhost:5000/"
Invoke-RestMethod -Uri "http://localhost:5000/api/v1/health"
Invoke-RestMethod -Uri "http://localhost:5000/api/v1/health/live"
Invoke-RestMethod -Uri "http://localhost:5000/api/v1/health/ready"
```

Run workspace quality checks:

```bash
pnpm format:check
pnpm typecheck
pnpm lint
pnpm build
pnpm audit
```

Verify Git whitespace consistency:

```bash
git diff --check
```

These commands provide basic repeatable verification but do not reproduce every temporary assertion or failure simulation performed during Day 3.

### 21. Planned Automated Testing Infrastructure

The following directories have been established:

```text
apps/api/tests/
├── integration/
│   └── .gitkeep
└── unit/
    └── .gitkeep
```

The directories currently contain placeholders rather than permanent automated tests.

Future testing infrastructure is expected to include:

| Tool               | Planned responsibility              |
| ------------------ | ----------------------------------- |
| Vitest             | Unit and integration test execution |
| Supertest          | HTTP API integration testing        |
| Playwright         | Browser-based end-to-end testing    |
| GitHub Actions     | Automated continuous integration    |
| Coverage reporting | Automated test coverage measurement |

Tool versions and configuration will be finalized during implementation.

### 22. Planned Permanent Regression Coverage

The temporary verification scenarios should be converted into repeatable automated test cases.

Priority coverage includes:

- Environment configuration validation.
- Pagination input validation.
- Pagination metadata generation.
- Application error classes.
- Error normalization.
- Standardized API responses.
- Health endpoint responses.
- Request identifier correlation.
- CORS behavior.
- HTTP security headers.
- Malformed request handling.
- Unexpected asynchronous error handling.
- Dependency-aware readiness.
- Graceful shutdown behavior.

Permanent tests should avoid exposing temporary verification routes in the production application.

### 23. Known Testing Limitations

The following limitations remain:

- Permanent automated unit tests have not been implemented.
- Permanent automated integration tests have not been implemented.
- Automated test coverage has not been measured.
- MongoDB connectivity has not been tested.
- Redis connectivity has not been tested.
- Database transaction behavior has not been tested.
- Authentication and authorization have not been implemented or tested.
- Native Linux SIGTERM behavior has not been verified.
- WebSocket connection shutdown has not been verified.
- Independent clean dependency installation remains pending.
- The esbuild installation script remains blocked.
- Production HTTPS termination has not been verified.
- Load testing and performance benchmarking have not been performed.
- Business-level concurrency and booking conflict tests remain pending.
- Continuous integration has not been configured.
- Production deployment has not been performed.

The absence of known dependency vulnerabilities and successful local verification does not establish complete production readiness.

### 24. Day 3 Acceptance Criteria

| Acceptance criterion                   | Status                   |
| -------------------------------------- | ------------------------ |
| Backend workspace initialized          | Passed                   |
| Backend development startup            | Passed                   |
| Integrated monorepo startup            | Passed                   |
| Compiled backend execution             | Passed                   |
| Runtime configuration validation       | Passed                   |
| HTTP security foundation               | Passed                   |
| Structured logging                     | Passed                   |
| Request identification                 | Passed                   |
| Centralized error handling             | Passed                   |
| Standardized API responses             | Passed                   |
| Pagination regression assertions       | 17/17 passed             |
| Health monitoring foundation           | Passed                   |
| Graceful shutdown foundation           | Passed                   |
| Workspace type checking                | 3/3 passed               |
| Workspace lint checks                  | 3/3 passed               |
| Workspace production builds            | 3/3 passed               |
| Local Turborepo caching                | 9/9 cache hits           |
| Dependency security audit              | No known vulnerabilities |
| Temporary verification cleanup         | Passed                   |
| Backend implementation synchronization | Passed                   |

### 25. Verification Conclusion

The GoodShotClub backend foundation satisfies the defined local implementation and verification requirements for Day 3.

The application provides a verified foundation for subsequent database integration, authentication, business feature development, and automated testing infrastructure.

Production readiness will be assessed separately after all required infrastructure, business functionality, security controls, and permanent verification mechanisms have been implemented.

## Day 4 — Infrastructure Verification Report

**Verification date:** December 19–20, 2026

### Infrastructure tests

| Test                                 | Result |
| ------------------------------------ | ------ |
| Docker Compose configuration         | Passed |
| MongoDB container health             | Passed |
| Redis container health               | Passed |
| MongoDB replica set primary election | Passed |
| Redis PING                           | Passed |
| Redis SET, GET and DEL               | Passed |
| MongoDB application connectivity     | Passed |
| Redis application connectivity       | Passed |

### Failure and recovery tests

| Scenario                      | Health | Liveness | Readiness |
| ----------------------------- | ------ | -------- | --------- |
| Normal operation              | 200    | 200      | 200       |
| Redis unavailable             | 200    | 200      | 503       |
| Redis recovered               | 200    | 200      | 200       |
| MongoDB unavailable           | 200    | 200      | 503       |
| MongoDB recovered             | 200    | 200      | 200       |
| Both dependencies unavailable | 200    | 200      | 503       |
| Both dependencies recovered   | 200    | 200      | 200       |

The API remained running throughout the tested runtime dependency outages.

### Startup failure tests

| Scenario                           | Exit code | HTTP port available |
| ---------------------------------- | --------- | ------------------- |
| MongoDB unavailable during startup | 1         | No                  |
| Redis unavailable during startup   | 1         | No                  |

Both scenarios completed connection cleanup.

### MongoDB transaction tests

| Scenario                     | Result |
| ---------------------------- | ------ |
| Transaction commit           | Passed |
| Transaction rollback         | Passed |
| Multiple-operation rollback  | Passed |
| Temporary collection removal | Passed |

### Graceful shutdown

The compiled API successfully handled SIGINT, closed the HTTP server, released MongoDB and Redis connections and released port 5000.

Database containers remained healthy after application shutdown.

### Code quality verification

| Check                        | Result                         |
| ---------------------------- | ------------------------------ |
| Frozen lockfile installation | Passed                         |
| Prettier                     | Passed                         |
| TypeScript                   | 3/3 tasks passed               |
| ESLint                       | 3/3 tasks passed               |
| Production build             | 3/3 tasks passed               |
| pnpm audit                   | No known vulnerabilities found |
| Environment file protection  | Passed                         |
| Temporary test file cleanup  | Passed                         |
| Git whitespace validation    | Passed                         |

### Verification limitations

These results represent manual local development verification.

Permanent automated integration tests, concurrent booking tests, production load testing, authenticated database connections, backup restoration testing and deployment verification remain pending.

## Day 5 - Owner Authentication Verification

Verification date: 23 December 2026 (IST)

Environment: Local Windows development environment with Docker,
MongoDB, Redis and the GoodShotClub API.

### Implementation Checks

- Shared package compilation: PASS
- Validation package compilation: PASS
- API TypeScript typecheck: PASS
- API ESLint verification: PASS
- API production compilation: PASS
- Argon2id password hashing and verification: PASS
- Duplicate owner provisioning rejection: PASS
- JWT token generation and verification: PASS
- Access and refresh token type isolation: PASS

### Authentication API Tests

| Test                                     | Result |
| ---------------------------------------- | ------ |
| Unknown owner credentials rejected       | PASS   |
| Invalid login payload rejected           | PASS   |
| Public registration endpoint unavailable | PASS   |
| Valid owner login                        | PASS   |
| Authentication cookies issued            | PASS   |
| HttpOnly cookie attributes               | PASS   |
| Cookie paths and expiration              | PASS   |
| Authenticated owner profile              | PASS   |
| MongoDB session persistence              | PASS   |
| Refresh token hash format                | PASS   |
| Refresh token rotation                   | PASS   |
| Absolute session expiration preserved    | PASS   |
| Missing CSRF header rejected             | PASS   |
| Invalid CSRF header rejected             | PASS   |
| Untrusted origin rejected                | PASS   |
| Old refresh token reuse rejected         | PASS   |
| Compromised session revoked              | PASS   |
| Logout clears authentication cookies     | PASS   |
| Logout revokes database session          | PASS   |
| Revoked access token rejected            | PASS   |
| Revoked refresh token rejected           | PASS   |
| Login rate limit enforced                | PASS   |
| Redis rate counter and TTL verified      | PASS   |

### Dependency Failure Tests

| Test                                        | Expected | Actual |
| ------------------------------------------- | -------- | ------ |
| Login during Redis failure                  | 503      | 503    |
| API liveness during Redis failure           | 200      | 200    |
| API readiness during Redis failure          | 503      | 503    |
| Redis recovery                              | PONG     | PONG   |
| API readiness after recovery                | 200      | 200    |
| Login after recovery with active rate limit | 429      | 429    |

### Final Database State

- Owner accounts: 1
- Active owner accounts: 1
- Active authentication sessions: 0
- Sessions revoked by token reuse: 1
- Sessions revoked by logout: 1
- Required owner indexes: Verified
- Required session indexes: Verified

### Issues Resolved During Testing

1. Mongoose immutable role validation error during owner login.

   Replaced full-document save with a targeted conditional update.
   Successful login was verified without removing immutable role protection.

2. Unexpected successful request during missing-CSRF-header testing.

   PowerShell retained headers from previous authenticated requests.
   An isolated session containing the current refresh cookie confirmed
   that missing CSRF protection correctly returns HTTP 403.

### Testing Limitations

These results represent local manual and temporary-script verification.

Production HTTPS, browser cookie enforcement, actual token expiration,
concurrent refresh requests, account-level throttling and automated
regression tests require additional verification.

## Phase 1 - Day 6 Testing Report

Date: 2026-12-23

Environment: Local development

### Automated and service-level verification

| Test suite                   | Result       |
| ---------------------------- | ------------ |
| Zod validation               | 11/11 passed |
| Mongoose model validation    | 17/17 passed |
| Resource service integration | 15/15 passed |
| Club configuration service   | 10/10 passed |
| Router structure             | 6/6 passed   |
| Pagination                   | 8/8 passed   |
| Initial provisioning         | 9/9 passed   |

Resource service regression tests were repeated
successfully after pagination refactoring.

### HTTP functional verification

- Public resource retrieval: PASS
- Public club configuration retrieval: PASS
- Unauthenticated administrative access rejection: PASS
- Owner authentication: PASS
- Administrative resource listing: PASS
- Multi-page pagination: PASS
- Resource type filtering: PASS
- Resource creation: PASS
- Duplicate resource prevention: PASS
- Individual resource retrieval: PASS
- Unpriced activation rejection: PASS
- Resource pricing and activation: PASS
- Public resource visibility: PASS
- Public response field restrictions: PASS
- Maintenance mode: PASS
- Resource archival: PASS
- Repeated archival idempotency: PASS
- Archived resource modification rejection: PASS
- Archived resource filtering: PASS
- Club configuration update: PASS
- Public configuration synchronization: PASS
- Provisioning configuration preservation: PASS
- Original configuration restoration: PASS

### Security and validation verification

- Missing CSRF header rejected: PASS
- Invalid CSRF header rejected: PASS
- Untrusted origin rejected: PASS
- Unauthorized resource modification prevented: PASS
- Negative pricing rejected: PASS
- Immutable resource code modification rejected: PASS
- Invalid resource ID rejected: PASS
- Nonexistent resource returns 404: PASS
- Invalid pagination rejected: PASS
- Invalid booking policy rejected: PASS
- Timezone modification rejected: PASS
- Owner logout: PASS
- Previous access credential rejected after logout: PASS

### Final database state

- Resources: 3
- Club configuration documents: 1
- Active resources: 0
- Active owners: 1

Temporary HTTP test resources were removed.

Original club booking policy was restored.

### Testing limitations

Tests were executed using temporary Node.js assertion
scripts and PowerShell HTTP requests.

These tests are not yet maintained as a permanent
automated regression suite.

Model-level concurrency protection was verified.
Deterministic concurrent HTTP conflict handling
requires additional testing.

Production browser security, deployment verification,
reservation concurrency and double-booking prevention
remain pending.

## Day 7 - Booking Engine Verification

Verification date: 2026-12-24

### Test Results

| Test group                                           | Passed |
| ---------------------------------------------------- | -----: |
| Booking validation, timezone, and interval utilities |     27 |
| Booking, reservation, and resource lock models       |     24 |
| Booking policy validation                            |     26 |
| Availability, pricing, and reference utilities       |     25 |
| Transactional booking and concurrency tests          |     27 |
| HTTP routing and authentication checks               |      8 |
| Public booking HTTP tests                            |     10 |
| Conflict and request manipulation tests              |      4 |
| Admin booking and CSRF tests                         |      9 |
| Retrieval, filtering, and pagination tests           |     13 |
| Concurrent HTTP booking tests                        |      3 |
| Database consistency tests                           |      5 |
| Total                                                |    181 |

Retrieval and concurrent HTTP test completion was confirmed
by the developer.

### Concurrency Verification

- Simultaneous requests for the same resource and time.
- Ten competing HTTP requests produce one successful booking.
- Conflicting requests receive HTTP 409.
- Adjacent bookings can succeed concurrently.
- Online and offline bookings share conflict prevention.
- Expired holds do not block new reservations.

### Database Consistency Verification

- Exactly five HTTP test bookings persisted.
- Exactly five matching reservations persisted.
- Exactly one resource lock existed for the test resource.
- No orphan or mismatched booking records.
- No overlapping reservation intervals.
- Temporary test data removed transactionally.

### Final Development Database State

| Collection       | Count |
| ---------------- | ----: |
| Resources        |     3 |
| Bookings         |     0 |
| Reservations     |     0 |
| Resource locks   |     0 |
| Active resources |     0 |

Original club resources were preserved.

### Testing Limitations

The verification was performed using temporary PowerShell,
Node.js, and MongoDB integration scripts.

These checks are not yet a persistent automated regression suite.

Additional production verification is required for lifecycle
transitions, payment processing, request idempotency, abuse
prevention, configuration update races, and injected failures
between booking and reservation persistence.

## Day 8 Testing Report

### Scope

Day 8 testing covered booking lifecycle transitions, transactional walk-in management, billing calculations, authentication, resource concurrency, database consistency and fresh provisioning.

### Consolidated Test Results

| Test Batch                                |  Passed |   Total |
| ----------------------------------------- | ------: | ------: |
| Booking lifecycle rules                   |      89 |      89 |
| Lifecycle validation                      |      38 |      38 |
| Transactional approval                    |      15 |      15 |
| Lifecycle integration                     |      43 |      43 |
| Walk-in validation and billing regression |      44 |      44 |
| Club settings regression                  |      16 |      16 |
| Authentication and security               |      19 |      19 |
| Booking HTTP integration                  |      46 |      46 |
| Walk-in HTTP integration                  |      45 |      45 |
| Concurrent HTTP integration               |      16 |      16 |
| Automatic scheduler expiration            |       7 |       7 |
| Lifecycle and occupancy HTTP integration  |      21 |      21 |
| No-show HTTP integration                  |      18 |      18 |
| Mixed-module concurrency                  |      10 |      10 |
| Fresh database provisioning               |      14 |      14 |
| **Total**                                 | **441** | **441** |

All recorded assertions passed in the completed test batches.

These assertions represent executed checks and do not constitute a formal code coverage measurement.

### Concurrent Request Testing

| Scenario                           | Requests | Successful | Conflicts |
| ---------------------------------- | -------: | ---------: | --------: |
| Simultaneous online bookings       |       10 |          1 |         9 |
| Simultaneous walk-ins              |       10 |          1 |         9 |
| Mixed online bookings and walk-ins |       10 |          1 |         9 |

The mixed workload contained five online booking requests and five walk-in requests targeting overlapping intervals on the same resource.

The online booking module won the tested contention scenario.

Exactly one new session persisted.

No HTTP 5xx responses were observed in these concurrency batches.

### Global Database Consistency Audit

| Parameter                         | Result |
| --------------------------------- | -----: |
| Booking records                   |      7 |
| Walk-in records                   |      4 |
| Reservation records               |     11 |
| Resource locks                    |      3 |
| Orphan reservations               |      0 |
| Overlapping blocking reservations |      0 |
| Detected consistency issues       |      0 |

The audit verified session-to-reservation relationships, resource identity, interval consistency, expiration state, release state and ongoing occupancy.

### Automatic Expiration Testing

A pending booking and its associated reservation were assigned an expired deadline in the isolated integration database.

The running scheduler automatically transitioned the booking to expired and released the reservation.

Expiration timestamps and reservation release timestamps were verified.

### Lifecycle Timing Fixtures

Selected lifecycle tests used synthetic timestamp adjustments in an isolated database to simulate elapsed sessions and expired booking deadlines.

Actual lifecycle transitions were executed through application services, HTTP endpoints or the running expiration scheduler.

The system clock was not modified.

### Fresh Provisioning Regression

A separate empty database was initialized using the club provisioning script.

The first execution created three resources and one club settings document.

The second execution reused existing configuration and skipped all three resources.

All 14 provisioning assertions passed.

### Monorepo Quality Checks

| Check                           | Result    |
| ------------------------------- | --------- |
| Prettier formatting             | Passed    |
| ESLint                          | 5/5 tasks |
| TypeScript and dependency tasks | 7/7 tasks |
| Production build                | 5/5 tasks |
| Git diff validation             | Passed    |

Total successful Turbo tasks: 17/17.

Turbo caching was enabled for eligible tasks.

### Test Environment Isolation

Integration testing used:

- NODE_ENV=test.
- Dedicated API port 5001.
- Isolated MongoDB integration database.
- Separate fresh provisioning database.
- Redis logical database 15.
- Temporary authentication secrets.
- Dedicated test owner account.

Both isolated MongoDB databases were deleted after verification.

Redis was empty and required no deletion.

Temporary integration environment variables were removed.

### Development Database Preservation

| Collection       | Before | After |
| ---------------- | -----: | ----: |
| Resources        |      3 |     3 |
| Active resources |      0 |     0 |
| Club settings    |      1 |     1 |
| Bookings         |      0 |     0 |
| Reservations     |      0 |     0 |
| Resource locks   |      0 |     0 |
| Walk-ins         |      0 |     0 |

MongoDB replica set health and Redis connectivity were verified after cleanup.

The integration API port was released.

Detailed graceful shutdown logs were not captured for the final integration run.

### Outstanding Testing Improvements

- Persistent automated regression test suite.
- Formal code coverage measurement.
- Continuous integration test execution.
- Production-scale load and stress testing.
- Multi-instance concurrency testing.
- Expanded transaction failure injection.
- Operating-hours boundary regression.
- Production index provisioning verification.
- Browser-based end-to-end testing.
- Payment and financial reporting tests.

The completed test batches verify the tested scenarios and do not guarantee the absence of all defects.
