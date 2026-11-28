# GoodShotClub — API Documentation

## 1. API Overview

- Architecture: REST API
- Framework: Express
- Data Format: JSON
- API Version: v1
- Development Base URL: http://localhost:5000/api/v1
- Production Base URL: To be configured
- Documentation Standard: OpenAPI

All endpoints in this document are planned
until their implementation is completed.

## 2. API Conventions

### HTTP Methods

| Method | Purpose                          |
| ------ | -------------------------------- |
| GET    | Retrieve data                    |
| POST   | Create data or execute an action |
| PATCH  | Partially update data            |
| PUT    | Replace a resource               |
| DELETE | Remove or archive a resource     |

### HTTP Status Codes

| Code | Meaning                                  |
| ---- | ---------------------------------------- |
| 200  | Successful request                       |
| 201  | Resource created                         |
| 202  | Accepted for asynchronous processing     |
| 204  | Successful request without response body |
| 400  | Invalid request                          |
| 401  | Authentication required                  |
| 403  | Access forbidden                         |
| 404  | Resource not found                       |
| 409  | Resource conflict                        |
| 422  | Validation failed                        |
| 429  | Too many requests                        |
| 500  | Internal server error                    |
| 503  | Service unavailable                      |

## 3. Response Structure

### Successful Response

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}
}
```

### Error Response

```json
{
  "success": false,
  "message": "Resource is unavailable",
  "error": {
    "code": "RESOURCE_UNAVAILABLE"
  },
  "requestId": "req_example"
}
```

### Paginated Response

```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  }
}
```

## 4. Access Levels

- PUBLIC: No administrator authentication required.
- VERIFIED: Secure customer verification required.
- ADMIN: Authenticated administrator required.
- PROVIDER: Verified external provider request.

## 5. Authentication APIs

Base path: /auth

| Method | Endpoint         | Access  |
| ------ | ---------------- | ------- |
| POST   | /login           | PUBLIC  |
| POST   | /verify-2fa      | PUBLIC  |
| POST   | /refresh         | Session |
| POST   | /logout          | ADMIN   |
| GET    | /me              | ADMIN   |
| POST   | /forgot-password | PUBLIC  |
| POST   | /reset-password  | PUBLIC  |
| POST   | /change-password | ADMIN   |
| POST   | /2fa/setup       | ADMIN   |
| POST   | /2fa/enable      | ADMIN   |
| POST   | /2fa/disable     | ADMIN   |
| GET    | /sessions        | ADMIN   |
| DELETE | /sessions/:id    | ADMIN   |

Public administrator registration is prohibited.

## 6. Resource APIs

| Method | Endpoint                 | Access |
| ------ | ------------------------ | ------ |
| GET    | /resources               | PUBLIC |
| GET    | /resources/:id           | PUBLIC |
| GET    | /resource-categories     | PUBLIC |
| POST   | /resource-categories     | ADMIN  |
| PATCH  | /resource-categories/:id | ADMIN  |
| POST   | /resources               | ADMIN  |
| PATCH  | /resources/:id           | ADMIN  |
| DELETE | /resources/:id           | ADMIN  |
| GET    | /pricing-rules           | ADMIN  |
| POST   | /pricing-rules           | ADMIN  |
| PATCH  | /pricing-rules/:id       | ADMIN  |

Public responses must exclude internal fields.

## 7. Availability APIs

| Method | Endpoint                  | Access |
| ------ | ------------------------- | ------ |
| GET    | /availability             | PUBLIC |
| GET    | /availability/:resourceId | PUBLIC |

Example:

GET /availability?date=2026-12-01&category=snooker

Availability is calculated from:

- Operating schedules.
- Existing reservations.
- Active sessions.
- Tournament matches.
- Maintenance periods.
- Resource status.

Displayed availability does not guarantee
successful reservation creation.

## 8. Booking APIs

| Method | Endpoint                                  | Access   |
| ------ | ----------------------------------------- | -------- |
| POST   | /bookings/quote                           | PUBLIC   |
| POST   | /bookings                                 | PUBLIC   |
| POST   | /bookings/verification/request            | PUBLIC   |
| POST   | /bookings/verification/confirm            | PUBLIC   |
| GET    | /bookings/track/:reference                | VERIFIED |
| POST   | /bookings/:reference/cancellation-request | VERIFIED |
| GET    | /bookings                                 | ADMIN    |
| GET    | /bookings/:id                             | ADMIN    |
| POST   | /bookings/manual                          | ADMIN    |
| PATCH  | /bookings/:id/approve                     | ADMIN    |
| PATCH  | /bookings/:id/reject                      | ADMIN    |
| PATCH  | /bookings/:id/cancel                      | ADMIN    |
| PATCH  | /bookings/:id/reschedule                  | ADMIN    |
| PATCH  | /bookings/:id/no-show                     | ADMIN    |

### Create Booking Request

```json
{
  "resourceId": "resource_object_id",
  "customerName": "Example Customer",
  "phone": "+919000000000",
  "email": "customer@example.com",
  "startTime": "2026-12-01T12:30:00.000Z",
  "durationMinutes": 60,
  "paymentPreference": "PAY_AT_CLUB",
  "marketingConsent": {
    "email": false,
    "whatsapp": false
  }
}
```

The backend calculates prices and validates
availability before creating a reservation.

Online bookings initially require approval.

## 9. Session APIs

| Method | Endpoint                   | Access |
| ------ | -------------------------- | ------ |
| GET    | /sessions                  | ADMIN  |
| GET    | /sessions/active           | ADMIN  |
| GET    | /sessions/:id              | ADMIN  |
| POST   | /sessions/start            | ADMIN  |
| PATCH  | /sessions/:id/extend       | ADMIN  |
| PATCH  | /sessions/:id/end          | ADMIN  |
| GET    | /sessions/:id/bill         | ADMIN  |
| POST   | /sessions/:id/refreshments | ADMIN  |
| POST   | /sessions/:id/settle       | ADMIN  |

## 10. Membership APIs

| Method | Endpoint                         | Access   |
| ------ | -------------------------------- | -------- |
| GET    | /membership-plans                | PUBLIC   |
| GET    | /members/public                  | PUBLIC   |
| POST   | /memberships/apply               | PUBLIC   |
| POST   | /memberships/verify              | VERIFIED |
| GET    | /members                         | ADMIN    |
| GET    | /members/:id                     | ADMIN    |
| PATCH  | /members/:id                     | ADMIN    |
| GET    | /memberships                     | ADMIN    |
| POST   | /membership-plans                | ADMIN    |
| PATCH  | /membership-plans/:id            | ADMIN    |
| PATCH  | /memberships/:id/approve         | ADMIN    |
| PATCH  | /memberships/:id/reject          | ADMIN    |
| POST   | /memberships/:id/renew           | ADMIN    |
| PATCH  | /memberships/:id/suspend         | ADMIN    |
| POST   | /memberships/verify-card         | ADMIN    |
| POST   | /memberships/:id/regenerate-card | ADMIN    |
| GET    | /memberships/:id/usage           | ADMIN    |

## 11. Payment APIs

| Method | Endpoint                | Access   |
| ------ | ----------------------- | -------- |
| POST   | /payments/orders        | VERIFIED |
| POST   | /payments/verify        | VERIFIED |
| GET    | /payments               | ADMIN    |
| GET    | /payments/:id           | ADMIN    |
| POST   | /payments/manual        | ADMIN    |
| POST   | /payments/:id/reconcile | ADMIN    |

Payment initiation must use a verified
booking or application context.

The backend must calculate the payable amount.

## 12. Refund APIs

| Method | Endpoint               | Access |
| ------ | ---------------------- | ------ |
| GET    | /refunds               | ADMIN  |
| GET    | /refunds/:id           | ADMIN  |
| POST   | /refunds               | ADMIN  |
| POST   | /refunds/:id/reconcile | ADMIN  |

Refund requests must support idempotency.

## 13. Invoice APIs

| Method | Endpoint                      | Access   |
| ------ | ----------------------------- | -------- |
| GET    | /invoices                     | ADMIN    |
| GET    | /invoices/:id                 | ADMIN    |
| GET    | /invoices/:id/download        | ADMIN    |
| POST   | /invoices/generate            | ADMIN    |
| POST   | /invoices/:id/send            | ADMIN    |
| GET    | /invoices/customer/:reference | VERIFIED |

## 14. Tournament APIs

| Method | Endpoint                              | Access |
| ------ | ------------------------------------- | ------ |
| GET    | /tournaments                          | PUBLIC |
| GET    | /tournaments/:slug                    | PUBLIC |
| POST   | /tournaments/:id/register             | PUBLIC |
| GET    | /tournaments/:id/fixtures             | PUBLIC |
| GET    | /tournaments/:id/results              | PUBLIC |
| GET    | /tournaments/:id/leaderboard          | PUBLIC |
| POST   | /tournaments                          | ADMIN  |
| PATCH  | /tournaments/:id                      | ADMIN  |
| GET    | /tournaments/:id/registrations        | ADMIN  |
| PATCH  | /tournament-registrations/:id/approve | ADMIN  |
| PATCH  | /tournament-registrations/:id/reject  | ADMIN  |
| POST   | /tournaments/:id/generate-fixtures    | ADMIN  |
| PATCH  | /matches/:id/schedule                 | ADMIN  |
| PATCH  | /matches/:id/score                    | ADMIN  |
| PATCH  | /matches/:id/result                   | ADMIN  |

## 15. Product and Inquiry APIs

| Method | Endpoint       | Access |
| ------ | -------------- | ------ |
| GET    | /products      | PUBLIC |
| GET    | /products/:id  | PUBLIC |
| POST   | /inquiries     | PUBLIC |
| POST   | /products      | ADMIN  |
| PATCH  | /products/:id  | ADMIN  |
| DELETE | /products/:id  | ADMIN  |
| GET    | /inquiries     | ADMIN  |
| PATCH  | /inquiries/:id | ADMIN  |

## 16. Review APIs

| Method | Endpoint             | Access |
| ------ | -------------------- | ------ |
| GET    | /reviews             | PUBLIC |
| POST   | /reviews             | PUBLIC |
| GET    | /admin/reviews       | ADMIN  |
| PATCH  | /reviews/:id/approve | ADMIN  |
| PATCH  | /reviews/:id/reject  | ADMIN  |
| DELETE | /reviews/:id         | ADMIN  |

## 17. Gallery APIs

| Method | Endpoint                | Access |
| ------ | ----------------------- | ------ |
| GET    | /gallery                | PUBLIC |
| GET    | /gallery/categories     | PUBLIC |
| POST   | /gallery/media          | ADMIN  |
| PATCH  | /gallery/media/:id      | ADMIN  |
| DELETE | /gallery/media/:id      | ADMIN  |
| POST   | /gallery/categories     | ADMIN  |
| PATCH  | /gallery/categories/:id | ADMIN  |

## 18. Promotion APIs

| Method | Endpoint             | Access |
| ------ | -------------------- | ------ |
| GET    | /promotions/public   | PUBLIC |
| POST   | /promotions/validate | PUBLIC |
| GET    | /promotions          | ADMIN  |
| POST   | /promotions          | ADMIN  |
| PATCH  | /promotions/:id      | ADMIN  |
| DELETE | /promotions/:id      | ADMIN  |

## 19. Refreshment APIs

| Method | Endpoint                 | Access |
| ------ | ------------------------ | ------ |
| GET    | /refreshments/menu       | ADMIN  |
| POST   | /refreshments/menu       | ADMIN  |
| PATCH  | /refreshments/menu/:id   | ADMIN  |
| POST   | /refreshments/orders     | ADMIN  |
| GET    | /refreshments/orders     | ADMIN  |
| PATCH  | /refreshments/orders/:id | ADMIN  |

## 20. Expense APIs

| Method | Endpoint                | Access |
| ------ | ----------------------- | ------ |
| GET    | /expenses               | ADMIN  |
| POST   | /expenses               | ADMIN  |
| GET    | /expenses/:id           | ADMIN  |
| PATCH  | /expenses/:id           | ADMIN  |
| GET    | /expenses/categories    | ADMIN  |
| POST   | /expenses/categories    | ADMIN  |
| GET    | /expenses/recurring     | ADMIN  |
| POST   | /expenses/recurring     | ADMIN  |
| PATCH  | /expenses/recurring/:id | ADMIN  |

## 21. Maintenance APIs

| Method | Endpoint                           | Access |
| ------ | ---------------------------------- | ------ |
| GET    | /maintenance                       | ADMIN  |
| POST   | /maintenance                       | ADMIN  |
| PATCH  | /maintenance/:id                   | ADMIN  |
| GET    | /maintenance/:id/affected-bookings | ADMIN  |
| POST   | /maintenance/:id/complete          | ADMIN  |

## 22. Customer APIs

| Method | Endpoint                | Access   |
| ------ | ----------------------- | -------- |
| GET    | /customers              | ADMIN    |
| GET    | /customers/:id          | ADMIN    |
| POST   | /customers              | ADMIN    |
| PATCH  | /customers/:id          | ADMIN    |
| GET    | /customers/:id/history  | ADMIN    |
| GET    | /customers/:id/consents | ADMIN    |
| GET    | /customers/export       | ADMIN    |
| POST   | /consents/unsubscribe   | VERIFIED |

## 23. Broadcast APIs

| Method | Endpoint                   | Access |
| ------ | -------------------------- | ------ |
| GET    | /broadcasts                | ADMIN  |
| POST   | /broadcasts                | ADMIN  |
| GET    | /broadcasts/:id            | ADMIN  |
| PATCH  | /broadcasts/:id            | ADMIN  |
| POST   | /broadcasts/:id/preview    | ADMIN  |
| POST   | /broadcasts/:id/test       | ADMIN  |
| POST   | /broadcasts/:id/send       | ADMIN  |
| POST   | /broadcasts/:id/schedule   | ADMIN  |
| POST   | /broadcasts/:id/cancel     | ADMIN  |
| GET    | /broadcasts/:id/recipients | ADMIN  |
| GET    | /message-templates         | ADMIN  |
| POST   | /message-templates         | ADMIN  |
| PATCH  | /message-templates/:id     | ADMIN  |

## 24. Analytics and Reporting APIs

| Method | Endpoint               | Access |
| ------ | ---------------------- | ------ |
| GET    | /analytics/dashboard   | ADMIN  |
| GET    | /analytics/revenue     | ADMIN  |
| GET    | /analytics/bookings    | ADMIN  |
| GET    | /analytics/resources   | ADMIN  |
| GET    | /analytics/memberships | ADMIN  |
| GET    | /analytics/customers   | ADMIN  |
| GET    | /analytics/expenses    | ADMIN  |
| POST   | /reports/generate      | ADMIN  |
| GET    | /reports/:id           | ADMIN  |
| GET    | /reports/:id/download  | ADMIN  |

## 25. Content and Settings APIs

| Method | Endpoint                  | Access |
| ------ | ------------------------- | ------ |
| GET    | /content/public           | PUBLIC |
| GET    | /content                  | ADMIN  |
| PATCH  | /content/:section         | ADMIN  |
| POST   | /content/:section/publish | ADMIN  |
| GET    | /settings                 | ADMIN  |
| PATCH  | /settings                 | ADMIN  |
| GET    | /settings/operating-hours | ADMIN  |
| PATCH  | /settings/operating-hours | ADMIN  |
| GET    | /audit-logs               | ADMIN  |

## 26. Notification APIs

| Method | Endpoint                 | Access |
| ------ | ------------------------ | ------ |
| GET    | /notifications           | ADMIN  |
| PATCH  | /notifications/:id/read  | ADMIN  |
| POST   | /notifications/:id/retry | ADMIN  |

## 27. Webhook APIs

| Method | Endpoint           | Access   |
| ------ | ------------------ | -------- |
| POST   | /webhooks/razorpay | PROVIDER |
| GET    | /webhooks/whatsapp | PROVIDER |
| POST   | /webhooks/whatsapp | PROVIDER |
| POST   | /webhooks/email    | PROVIDER |

Requirements:

- Verify provider signatures.
- Preserve raw request body when required.
- Persist unique provider event identifiers.
- Handle duplicate events safely.
- Handle out-of-order events.
- Process expensive operations asynchronously.

## 28. Health APIs

| Method | Endpoint      | Access                  |
| ------ | ------------- | ----------------------- |
| GET    | /health/live  | PUBLIC                  |
| GET    | /health/ready | Restricted or sanitized |

Health responses must not expose credentials
or sensitive infrastructure details.

## 29. API Security

- Validate all incoming requests.
- Authenticate protected endpoints.
- Enforce administrator authorization.
- Rate limit public endpoints.
- Protect against CSRF where applicable.
- Configure strict CORS policies.
- Validate uploaded files.
- Prevent mass assignment.
- Redact sensitive response fields.
- Verify resource ownership where applicable.

## 30. API Error Codes

- VALIDATION_ERROR
- AUTHENTICATION_REQUIRED
- INVALID_CREDENTIALS
- ACCESS_DENIED
- RESOURCE_NOT_FOUND
- RESOURCE_UNAVAILABLE
- BOOKING_CONFLICT
- BOOKING_EXPIRED
- INVALID_STATUS_TRANSITION
- PAYMENT_VERIFICATION_FAILED
- REFUND_LIMIT_EXCEEDED
- MEMBERSHIP_EXPIRED
- BENEFIT_LIMIT_EXCEEDED
- RATE_LIMIT_EXCEEDED
- INTERNAL_SERVER_ERROR

## 31. API Implementation Status

All endpoints are currently planned.

Detailed request schemas, response schemas,
authorization rules and OpenAPI specifications
will be added alongside implementation.
