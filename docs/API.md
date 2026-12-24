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

## Phase 1 — Day 3: Implemented API Foundation

**Last updated:** December 2, 2026

**Implementation status:** Backend foundation implemented

This section documents the currently implemented API behavior. Where earlier planned specifications differ from the implemented foundation, this section describes the current behavior. Future business endpoints remain planned until explicitly implemented.

### 1. API Configuration

| Configuration           | Value                 |
| ----------------------- | --------------------- |
| Service name            | GoodShotClub API      |
| Application version     | 0.1.0                 |
| API version             | v1                    |
| Local base URL          | http://localhost:5000 |
| Versioned API prefix    | /api/v1               |
| Default response format | JSON                  |
| Character encoding      | UTF-8                 |

Production API URLs will be configured during the deployment phase.

### 2. Implemented Endpoints

| Method | Endpoint               | Authentication | Status      |
| ------ | ---------------------- | -------------- | ----------- |
| GET    | `/`                    | Not required   | Implemented |
| GET    | `/api/v1/health`       | Not required   | Implemented |
| GET    | `/api/v1/health/live`  | Not required   | Implemented |
| GET    | `/api/v1/health/ready` | Not required   | Implemented |

All business-related endpoints remain planned.

### 3. Standard Success Response

Successful API responses use the following structure:

```json
{
  "success": true,
  "message": "Request completed successfully",
  "data": {},
  "requestId": "550e8400-e29b-41d4-a716-446655440000"
}
```

| Field     | Type    | Description                               |
| --------- | ------- | ----------------------------------------- |
| success   | boolean | Always true for successful JSON responses |
| message   | string  | Human-readable response message           |
| data      | generic | Endpoint-specific response data           |
| requestId | string  | Server-generated request identifier       |
| meta      | object  | Optional response metadata                |

The response data structure depends on the requested endpoint.

### 4. Standard Error Response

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
  "requestId": "550e8400-e29b-41d4-a716-446655440000"
}
```

| Field         | Type    | Description                                   |
| ------------- | ------- | --------------------------------------------- |
| success       | boolean | Always false for standardized error responses |
| message       | string  | Human-readable error message                  |
| error.code    | string  | Machine-readable application error code       |
| error.details | array   | Optional field-level error details            |
| requestId     | string  | Request correlation identifier                |

Unexpected internal errors return a generic message instead of exposing internal exception details or stack traces.

### 5. HTTP Status Codes

The backend defines reusable constants for the following HTTP status codes.

| Status | Name                   | Purpose                                    |
| ------ | ---------------------- | ------------------------------------------ |
| 200    | OK                     | Successful request                         |
| 201    | Created                | Successful resource creation               |
| 204    | No Content             | Successful request without a response body |
| 400    | Bad Request            | Invalid or malformed request               |
| 401    | Unauthorized           | Authentication required                    |
| 403    | Forbidden              | Insufficient permissions                   |
| 404    | Not Found              | Resource or endpoint not found             |
| 405    | Method Not Allowed     | Unsupported HTTP method                    |
| 409    | Conflict               | Resource or business-state conflict        |
| 413    | Payload Too Large      | Request exceeds configured limits          |
| 415    | Unsupported Media Type | Unsupported request encoding or media type |
| 422    | Unprocessable Entity   | Request validation failure                 |
| 429    | Too Many Requests      | Request rate limit exceeded                |
| 500    | Internal Server Error  | Unexpected application failure             |
| 503    | Service Unavailable    | Application or service unavailable         |

Defining a status code does not mean every corresponding business behavior has already been implemented.

Authentication, authorization, rate limiting, and dedicated method-not-allowed handling remain pending.

### 6. Application Error Codes

| Error code             | Intended HTTP status |
| ---------------------- | -------------------- |
| BAD_REQUEST            | 400                  |
| INVALID_JSON           | 400                  |
| UNAUTHORIZED           | 401                  |
| FORBIDDEN              | 403                  |
| NOT_FOUND              | 404                  |
| ROUTE_NOT_FOUND        | 404                  |
| CONFLICT               | 409                  |
| PAYLOAD_TOO_LARGE      | 413                  |
| UNSUPPORTED_MEDIA_TYPE | 415                  |
| VALIDATION_ERROR       | 422                  |
| TOO_MANY_REQUESTS      | 429                  |
| INTERNAL_SERVER_ERROR  | 500                  |
| SERVICE_UNAVAILABLE    | 503                  |

Application error codes provide a stable machine-readable contract for frontend error handling.

Some error codes are reserved for future feature modules.

### 7. API Welcome Endpoint

**Method:** GET

**Path:** `/`

**Authentication:** Not required

**Success status:** 200 OK

Example response:

```json
{
  "success": true,
  "message": "Welcome to GoodShotClub API",
  "data": {
    "version": "0.1.0",
    "apiPrefix": "/api/v1"
  },
  "requestId": "550e8400-e29b-41d4-a716-446655440000"
}
```

### 8. Application Health Endpoint

**Method:** GET

**Path:** `/api/v1/health`

**Authentication:** Not required

**Success status:** 200 OK

Example response:

```json
{
  "success": true,
  "message": "Application is healthy",
  "data": {
    "status": "healthy",
    "service": "GoodShotClub API",
    "version": "0.1.0",
    "timestamp": "2026-12-02T12:00:00.000Z",
    "uptime": 120
  },
  "requestId": "550e8400-e29b-41d4-a716-446655440000"
}
```

The uptime value represents the application process uptime in whole seconds.

The current health endpoint reports application-level health and does not independently verify external dependencies.

### 9. Liveness Endpoint

**Method:** GET

**Path:** `/api/v1/health/live`

**Authentication:** Not required

**Success status:** 200 OK

Example response:

```json
{
  "success": true,
  "message": "Application is alive",
  "data": {
    "status": "alive",
    "timestamp": "2026-12-02T12:00:00.000Z"
  },
  "requestId": "550e8400-e29b-41d4-a716-446655440000"
}
```

The liveness endpoint determines whether the application process can respond to HTTP requests.

Liveness does not depend on database or Redis availability.

### 10. Readiness Endpoint

**Method:** GET

**Path:** `/api/v1/health/ready`

**Authentication:** Not required

**Success status:** 200 OK

Example response:

```json
{
  "success": true,
  "message": "Application is ready",
  "data": {
    "status": "ready",
    "timestamp": "2026-12-02T12:00:00.000Z",
    "dependencies": {
      "mongodb": "not_configured",
      "redis": "not_configured"
    }
  },
  "requestId": "550e8400-e29b-41d4-a716-446655440000"
}
```

Supported dependency status values:

- `up`
- `down`
- `not_configured`

MongoDB and Redis currently return `not_configured` because their integrations have not yet been implemented.

When the application is marked as not ready to accept traffic, the readiness endpoint returns HTTP 503.

Example response:

```json
{
  "success": false,
  "message": "Application is not ready to accept traffic",
  "error": {
    "code": "SERVICE_UNAVAILABLE"
  },
  "requestId": "550e8400-e29b-41d4-a716-446655440000"
}
```

Dependency-aware readiness checks will be implemented during database infrastructure integration.

All three health endpoints configure the following response header:

```http
Cache-Control: no-store
```

### 11. Request Identification

Every request processed by the HTTP logging middleware receives a server-generated UUID.

The request identifier is returned in the response header:

```http
X-Request-ID: 550e8400-e29b-41d4-a716-446655440000
```

Standard JSON responses also include the same identifier in the `requestId` field.

Request identifiers support:

- Application log correlation.
- HTTP request troubleshooting.
- Error investigation.
- Future operational monitoring.
- Customer support investigations.

Incoming client-provided request identifiers are not trusted as the application's generated request identifier.

### 12. Pagination

Reusable pagination utilities are implemented for future collection endpoints.

#### Query Parameters

| Parameter | Type             | Default | Validation              |
| --------- | ---------------- | ------- | ----------------------- |
| page      | Positive integer | 1       | Minimum 1; safe integer |
| limit     | Positive integer | 10      | Minimum 1; maximum 100  |

The maximum permitted pagination offset is 100,000.

#### Offset Calculation

```text
skip = (page - 1) * limit
```

The calculated offset must be a safe integer and must not exceed the configured maximum.

The pagination validator accepts positive integer numbers and digit-only numeric strings.

Invalid input includes:

- Zero or negative values.
- Decimal values.
- Boolean values.
- Array values.
- Empty strings.
- Scientific notation strings.
- Limits greater than 100.
- Unsafe integer values or offsets.
- Offsets greater than 100,000.

Invalid pagination input produces a Zod validation error, which the centralized error middleware maps to HTTP 422 when used within the HTTP request lifecycle.

#### Paginated Response

Illustrative future collection response:

```json
{
  "success": true,
  "message": "Resources retrieved successfully",
  "data": [
    {
      "id": "resource-1"
    },
    {
      "id": "resource-2"
    }
  ],
  "requestId": "550e8400-e29b-41d4-a716-446655440000",
  "meta": {
    "pagination": {
      "page": 1,
      "limit": 2,
      "totalItems": 45,
      "totalPages": 23,
      "hasNextPage": true,
      "hasPreviousPage": false
    }
  }
}
```

#### Pagination Metadata

| Field           | Type    | Description                                               |
| --------------- | ------- | --------------------------------------------------------- |
| page            | number  | Current requested page                                    |
| limit           | number  | Maximum items per page                                    |
| totalItems      | number  | Total matching records                                    |
| totalPages      | number  | Total available pages                                     |
| hasNextPage     | boolean | Whether a subsequent page exists                          |
| hasPreviousPage | boolean | Whether a previous page exists for a non-empty collection |

Total pages are calculated as:

```text
totalPages = ceil(totalItems / limit)
```

An empty collection has zero total pages.

The maximum offset is a provisional performance safeguard. Cursor-based pagination may be introduced for large datasets.

No permanent paginated business endpoint is currently exposed.

### 13. Resource Creation and Empty Responses

The response utility supports HTTP 201 for successful resource creation.

HTTP 204 responses contain no response body.

The request identifier remains available through the `X-Request-ID` response header.

Permanent business endpoints using these response utilities will be implemented in future development stages.

### 14. Unknown Route Handling

Requests to unknown endpoints return HTTP 404.

Example response:

```json
{
  "success": false,
  "message": "The requested endpoint does not exist",
  "error": {
    "code": "ROUTE_NOT_FOUND"
  },
  "requestId": "550e8400-e29b-41d4-a716-446655440000"
}
```

Temporary development verification routes are not included in the application.

### 15. Malformed JSON Handling

Malformed JSON request bodies return HTTP 400.

Example response:

```json
{
  "success": false,
  "message": "Request body contains invalid JSON",
  "error": {
    "code": "INVALID_JSON"
  },
  "requestId": "550e8400-e29b-41d4-a716-446655440000"
}
```

### 16. Unexpected Internal Errors

Unexpected application errors return HTTP 500.

```json
{
  "success": false,
  "message": "An unexpected error occurred",
  "error": {
    "code": "INTERNAL_SERVER_ERROR"
  },
  "requestId": "550e8400-e29b-41d4-a716-446655440000"
}
```

Internal exception messages and stack traces are not exposed to clients.

The server records structured error information associated with the request identifier.

### 17. Request Security Configuration

| Configuration                  | Current value |
| ------------------------------ | ------------- |
| JSON request body limit        | 100 KB        |
| URL-encoded request body limit | 100 KB        |
| URL-encoded parameter limit    | 100           |
| HTTP request timeout           | 30 seconds    |
| HTTP headers timeout           | 15 seconds    |
| HTTP keep-alive timeout        | 5 seconds     |
| CORS preflight cache duration  | 600 seconds   |
| Graceful shutdown timeout      | 30 seconds    |

The HTTP request timeout governs request reception rather than establishing a universal business-operation execution deadline.

### 18. Cross-Origin Resource Sharing

Allowed browser origins are derived from the configured `WEB_URL` and `ADMIN_URL` environment variables.

Default local development origins:

```text
http://localhost:5173
http://localhost:5174
```

Configured HTTP methods:

```text
GET, POST, PUT, PATCH, DELETE, OPTIONS, HEAD
```

Configured allowed request headers:

```text
Content-Type
Authorization
X-Request-ID
```

Exposed response header:

```text
X-Request-ID
```

Credentialed cross-origin requests are enabled for allowed origins.

Requests without an Origin header are permitted by the CORS configuration.

Disallowed browser origins do not receive the corresponding access-control permission header. CORS does not provide authentication or prevent direct non-browser HTTP requests.

### 19. API Logging

HTTP request logging records:

- Request identifier.
- HTTP method.
- Request path without query string.
- Response status code.
- Response duration.

HTTP request log severity is determined by the response status and error state.

| Response category    | Typical log level |
| -------------------- | ----------------- |
| Successful responses | info              |
| Client errors        | warn              |
| Server errors        | error             |

Configured sensitive fields are redacted from structured logs.

Development logging uses human-readable formatting, while production logging uses structured JSON.

### 20. Implementation Boundaries

The following capabilities are not yet implemented:

- Owner authentication and authorization.
- Access and refresh token lifecycle.
- Two-factor authentication.
- Rate limiting.
- CSRF protection.
- MongoDB connectivity.
- Redis connectivity.
- Booking management endpoints.
- Customer management endpoints.
- Membership endpoints.
- Payment processing endpoints.
- Tournament endpoints.
- Administrative reporting endpoints.
- OpenAPI documentation generation.
- Permanent automated API integration tests.

The current implementation establishes the common API foundation required by these future modules.

All examples in this section use illustrative request identifiers, timestamps, uptime values, and resource data. They do not represent persisted production records.

## Day 4 — Dependency-Aware Health Endpoints

### GET /api/v1/health

Reports application process health.

Returns HTTP 200 while the application process is healthy, including during the tested database outage scenarios.

### GET /api/v1/health/live

Reports application liveness.

Returns HTTP 200 while the application remains responsive.

### GET /api/v1/health/ready

Reports application readiness based on application lifecycle and required database availability.

#### Successful response — HTTP 200

```json
{
  "success": true,
  "message": "Application is ready",
  "data": {
    "status": "ready",
    "timestamp": "2026-12-19T18:45:43.634Z",
    "dependencies": {
      "mongodb": "up",
      "redis": "up"
    }
  },
  "requestId": "<generated-request-id>"
}
```

#### Dependency unavailable — HTTP 503

```json
{
  "success": false,
  "message": "Application is not ready to accept traffic",
  "error": {
    "code": "SERVICE_UNAVAILABLE"
  },
  "requestId": "<generated-request-id>"
}
```

### Behaviour

- Readiness requires both MongoDB and Redis.
- Runtime dependency outages do not automatically terminate the API process.
- Readiness recovers after required dependencies become available again.
- Startup dependency failures prevent HTTP server initialization.
- Health responses use the `Cache-Control: no-store` header.
- Connection strings, credentials and internal database errors must not be exposed in public health responses.

## Implemented Owner Authentication API

Base path: `/api/v1/auth`

Authentication is restricted to the club owner.
Public customers are not required to create authentication accounts.

### Authentication Endpoints

| Method | Endpoint      | Authentication                     | Description                      |
| ------ | ------------- | ---------------------------------- | -------------------------------- |
| POST   | /auth/login   | Public with CSRF protection        | Authenticate owner               |
| POST   | /auth/refresh | Refresh cookie and CSRF protection | Rotate token pair                |
| POST   | /auth/logout  | CSRF protection                    | Revoke session and clear cookies |
| GET    | /auth/me      | Access cookie                      | Retrieve authenticated owner     |

### Login Request

Content-Type: application/json

    {
      "email": "owner@example.com",
      "password": "owner-password"
    }

Successful authentication returns the owner profile.
Access and refresh tokens are delivered through HttpOnly cookies
and are not included in the JSON response.

### Authentication Cookies

| Cookie            | Lifetime              | Path         |
| ----------------- | --------------------- | ------------ |
| gsc_access_token  | 15 minutes by default | /api/v1      |
| gsc_refresh_token | 7 days by default     | /api/v1/auth |

Cookie security attributes:

- HttpOnly enabled.
- SameSite Strict.
- Secure enabled in production.
- Host-only cookies.

### CSRF Protection

Authentication mutation endpoints require:

- Origin matching the configured admin application origin.
- X-CSRF-Protection header with the value 1.

Requests with missing or invalid CSRF protection are rejected.

### Login Rate Limiting

- Maximum five login requests per IP address per 15-minute window.
- Redis-backed atomic request counter.
- Successful and unsuccessful login requests count toward the limit.
- Excess requests return HTTP 429.
- Redis unavailability causes login requests to fail closed with HTTP 503.

### Authentication Error Responses

| HTTP Status | Description                                           |
| ----------- | ----------------------------------------------------- |
| 401         | Invalid credentials, invalid token or revoked session |
| 403         | Invalid origin or CSRF protection                     |
| 422         | Invalid request payload                               |
| 429         | Login rate limit exceeded                             |
| 503         | Authentication dependency unavailable                 |

### Refresh Token Rotation

Every successful refresh issues a new token pair.

The previous refresh token becomes invalid.
Reuse of an invalidated refresh token revokes the affected session.

Refresh operations do not extend the original absolute session expiration.

### Logout

Logout revokes the associated database session and clears authentication
cookies. Tokens belonging to a revoked session cannot restore authentication.

## Resource Management API

Implemented during Phase 1, Day 6.

Base URL: `/api/v1`

### Administrative endpoints

| Method | Endpoint             | Description                                  |
| ------ | -------------------- | -------------------------------------------- |
| GET    | /admin/resources     | List resources with pagination and filtering |
| POST   | /admin/resources     | Create a resource                            |
| GET    | /admin/resources/:id | Retrieve a resource                          |
| PATCH  | /admin/resources/:id | Update a resource                            |
| DELETE | /admin/resources/:id | Archive a resource                           |
| GET    | /admin/club/settings | Retrieve club configuration                  |
| PATCH  | /admin/club/settings | Update club configuration                    |

All administrative endpoints require an authenticated owner.

Write operations additionally require a trusted Origin
and the X-CSRF-Protection header with value 1.

### Public endpoints

| Method | Endpoint              | Description                        |
| ------ | --------------------- | ---------------------------------- |
| GET    | /public/resources     | Retrieve active, priced resources  |
| GET    | /public/club/settings | Retrieve public club configuration |

Public endpoints do not require authentication.

Internal database fields and private configuration
are excluded from public responses.

### Resource listing

Supported query parameters:

- page: defaults to 1
- limit: defaults to 20, maximum 100
- type: snooker, pool, ps5
- status: active, inactive, maintenance, archived

Archived resources are excluded by default.

Pagination metadata is returned under meta.pagination.

Resources are sorted by displayOrder and _id.

### Resource management rules

- Resource codes must be unique.
- Resource code and type are immutable.
- Monetary values are stored as integer paise.
- Active resources require positive hourly pricing.
- Inactive and maintenance resources are hidden publicly.
- Archived resources cannot be modified.
- Archival disables online and offline booking options.
- Repeated archival is idempotent.
- Resource deletion is implemented as soft deletion.

### Club configuration rules

- Only one club configuration document is permitted.
- Timezone is fixed to Asia/Kolkata.
- Weekly operating hours must contain seven unique days.
- Operating hours use hourly boundaries.
- Minimum booking duration is 60 minutes.
- Booking slot interval is 60 minutes.
- Advance booking window is configurable.
- Pending booking expiration is configurable.
- Partial updates preserve unspecified settings.

### HTTP status codes

- 200: Successful retrieval or modification
- 201: Resource created
- 400: Invalid resource state
- 401: Authentication required
- 403: Authorization or CSRF rejection
- 404: Resource not found
- 409: Duplicate resource or conflicting modification
- 422: Request validation failure
- 503: Club configuration unavailable

Booking-aware resource modification and reservation
conflict prevention will be implemented in the
booking engine phase.

## Booking Management API

### Public Booking Endpoints

Base path: `/api/v1/public/bookings`

| Method | Endpoint        | Description                               |
| ------ | --------------- | ----------------------------------------- |
| GET    | `/availability` | Retrieve resource availability for a date |
| POST   | `/`             | Create an online booking request          |

Public availability query parameters:

- `resourceId`: Required MongoDB ObjectId.
- `date`: Required date in YYYY-MM-DD format.

Public booking request example:

```json
{
  "resourceId": "507f1f77bcf86cd799439011",
  "date": "2026-12-25",
  "startTime": "12:00",
  "durationMinutes": 120,
  "customer": {
    "name": "Test Customer",
    "phone": "9876543210"
  },
  "notes": "Optional booking notes"
}
```

Online bookings are created with:

- Source: online
- Status: pending
- Payment status: unpaid
- Configurable pending expiration
- Server-calculated pricing

Public booking receipts exclude internal booking IDs, customer
information, private notes, and booking source.

### Admin Booking Endpoints

Base path: `/api/v1/admin/bookings`

| Method | Endpoint        | Description                               |
| ------ | --------------- | ----------------------------------------- |
| GET    | `/`             | List bookings with filters and pagination |
| GET    | `/availability` | Retrieve offline booking availability     |
| GET    | `/:id`          | Retrieve booking details                  |
| POST   | `/`             | Create a confirmed offline booking        |

All admin endpoints require authenticated owner access.

Admin booking creation additionally requires:

- Trusted admin origin.
- X-CSRF-Protection header with value 1.

Supported list filters:

- resourceId
- status
- source
- date
- page
- limit

Pagination defaults:

- Page: 1
- Limit: 20
- Maximum limit: 100

Offline bookings are created with confirmed status, unpaid payment
status, and no pending expiration.

### Booking Rules

- Minimum booking duration: 60 minutes.
- Booking interval: 60 minutes.
- Booking times follow Asia/Kolkata timezone.
- Operating hours are controlled by club settings.
- Advance booking limits are configurable.
- Resource pricing and booking permissions are validated.
- Online and offline bookings share the same reservation engine.
- Booking source, status, and pricing are assigned by the server.
- Expired reservation holds do not block availability.

### Booking Response Codes

| Status | Description                                   |
| ------ | --------------------------------------------- |
| 200    | Successful retrieval                          |
| 201    | Booking created                               |
| 400    | Booking policy violation                      |
| 401    | Authentication required                       |
| 403    | Forbidden or CSRF validation failure          |
| 404    | Resource or booking not found                 |
| 409    | Booking conflict or unavailable resource      |
| 422    | Request validation failure                    |
| 503    | Required service or configuration unavailable |

### Implementation Status

Booking creation, availability, pricing, retrieval, filtering,
pagination, and transactional conflict prevention are implemented.

Booking approval, rejection, cancellation, automatic expiration,
walk-in lifecycle, payment processing, and public booking rate
limiting remain pending.

## Booking Lifecycle and Walk-in Management

### Booking Lifecycle Endpoints

All endpoints use the `/api/v1` prefix and require authenticated owner access. Mutation endpoints additionally require a trusted origin and CSRF protection.

| Method | Endpoint                       | Description                      |
| ------ | ------------------------------ | -------------------------------- |
| POST   | `/admin/bookings/:id/approve`  | Approve a pending booking        |
| POST   | `/admin/bookings/:id/reject`   | Reject a pending booking         |
| POST   | `/admin/bookings/:id/cancel`   | Cancel an eligible booking       |
| POST   | `/admin/bookings/:id/start`    | Start a confirmed booking        |
| POST   | `/admin/bookings/:id/complete` | Complete an ongoing booking      |
| POST   | `/admin/bookings/:id/no-show`  | Mark a missed booking as no-show |

### Booking Lifecycle Rules

- Pending bookings may be approved, rejected, cancelled or expired.
- Confirmed bookings may be started, cancelled or marked as no-show.
- Ongoing bookings may be completed.
- Terminal booking states cannot transition further.
- Pending bookings cannot be approved after expiration.
- Confirmed bookings can only start within their scheduled interval.
- No-show transitions are allowed after the scheduled session ends.
- Booking lifecycle transitions preserve existing pricing and payment status.
- Booking and reservation updates execute within the same MongoDB transaction.

### Request Validation

Approve, start and complete endpoints accept an empty request body.

Reject and cancel endpoints require a reason:

```json
{
  "reason": "Customer requested cancellation"
}
```

The no-show endpoint accepts an optional reason.

### Walk-in Management Endpoints

| Method | Endpoint                       | Description                         |
| ------ | ------------------------------ | ----------------------------------- |
| POST   | `/admin/walk-ins`              | Create an immediate walk-in session |
| GET    | `/admin/walk-ins`              | Retrieve paginated walk-in sessions |
| GET    | `/admin/walk-ins/:id`          | Retrieve walk-in details            |
| POST   | `/admin/walk-ins/:id/complete` | Complete a walk-in session          |

### Create Walk-in Request

```json
{
  "resourceId": "507f1f77bcf86cd799439011",
  "plannedDurationMinutes": 60,
  "customer": {
    "name": "Example Customer",
    "phone": "9876543210"
  },
  "notes": "Walk-in session"
}
```

Customer information and notes are optional.

Planned duration must be between 60 and 1440 minutes in multiples of 60 minutes.

The resource must be active, available for offline booking, within operating hours and free from conflicting reservations or ongoing sessions.

Successful creation returns HTTP 201.

### Walk-in Query Parameters

| Parameter  | Description                               |
| ---------- | ----------------------------------------- |
| status     | ongoing or completed                      |
| resourceId | Filter by resource                        |
| date       | Club-local date in YYYY-MM-DD format      |
| page       | Page number, default 1                    |
| limit      | Records per page, default 20, maximum 100 |

Pagination metadata includes page, limit, totalItems, totalPages, hasNextPage and hasPreviousPage.

### Walk-in Completion and Billing

Completion calculates actual elapsed duration and rounds billable duration upward to the next 60-minute interval, with a minimum charge of one hour.

The original hourly rate snapshot is preserved.

All monetary values are represented in integer paise using INR.

Payment status remains unchanged during completion.

The hourly rounding policy is provisional until confirmed by the club owner.

### Error Handling

| HTTP Status | Description                                           |
| ----------- | ----------------------------------------------------- |
| 401         | Authentication required                               |
| 403         | Access or trusted-origin validation failed            |
| 404         | Booking, resource or walk-in not found                |
| 409         | Invalid transition, occupancy or reservation conflict |
| 422         | Request validation failed                             |
| 503         | Infrastructure or consistency failure                 |

### Automatic Booking Expiration

Pending booking expiration is handled internally by the API scheduler.

There is no public expiration endpoint.

Expired bookings release their associated reservations transactionally.
