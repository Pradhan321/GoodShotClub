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
