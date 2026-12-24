# GoodShotClub — Database Design

## 1. Database Overview

- Database: MongoDB
- ODM: Mongoose
- Production Provider: MongoDB Atlas
- Database Architecture: Shared modular monolith database
- Transaction Support: Replica set required

## 2. Database Conventions

- Primary identifiers: MongoDB ObjectId.
- Public references: Unique business identifiers.
- Field naming: camelCase.
- Monetary values: Integer paise.
- Currency: INR.
- Stored timestamps: UTC.
- Business timezone: Asia/Kolkata.
- Phone numbers: Normalized international format.
- Historical financial records must be preserved.

Most mutable collections include:

- createdAt
- updatedAt

Passwords, recovery codes and verification tokens
must not be stored in plaintext.

## 3. Authentication Collections

### 3.1 admins

Fields:

- _id
- fullName
- email
- passwordHash
- role
- isActive
- twoFactorEnabled
- encryptedTotpSecret
- recoveryCodeHashes
- failedLoginAttempts
- lockedUntil
- lastLoginAt
- createdAt
- updatedAt

Indexes:

- Unique email.

### 3.2 authSessions

Fields:

- _id
- adminId
- refreshTokenHash
- ipAddress
- userAgent
- expiresAt
- revokedAt
- createdAt

Indexes:

- Unique refreshTokenHash.
- adminId and expiresAt.
- TTL on expiresAt where appropriate.

### 3.3 verificationChallenges

Fields:

- _id
- purpose
- subjectReference
- destination
- codeHash
- attempts
- expiresAt
- consumedAt
- createdAt

## 4. Resource Collections

### 4.1 resourceCategories

Fields:

- _id
- name
- slug
- description
- imageId
- minimumBookingMinutes
- bookingIntervalMinutes
- isActive
- createdAt
- updatedAt

Examples:

- Snooker
- Pool
- PS5

### 4.2 resources

Fields:

- _id
- categoryId
- name
- resourceCode
- description
- images
- baseHourlyRatePaise
- status
- isBookable
- displayOrder
- archivedAt
- createdAt
- updatedAt

Statuses:

- ACTIVE
- INACTIVE
- MAINTENANCE
- ARCHIVED

Indexes:

- Unique resourceCode.
- categoryId and status.

### 4.3 resourceLocks

Fields:

- _id
- resourceId
- version
- updatedAt

Unique index on resourceId.

Used to serialize conflicting reservation
operations within database transactions.

### 4.4 pricingRules

Fields:

- _id
- name
- categoryId
- resourceId
- ruleType
- pricePaise
- applicableDays
- startTime
- endTime
- validFrom
- validUntil
- priority
- isActive

## 5. Customer Collections

### 5.1 customers

Fields:

- _id
- customerCode
- fullName
- phone
- email
- memberId
- phoneVerifiedAt
- firstVisitAt
- lastVisitAt
- totalVisits
- totalSpentPaise
- preferredCategories
- whatsappMarketingConsent
- emailMarketingConsent
- source
- tags
- adminNotes
- createdAt
- updatedAt

Indexes:

- Unique customerCode.
- Unique normalized phone where present.
- lastVisitAt.
- memberId.

Customer profiles do not contain login credentials.

Unverified customer submissions must not overwrite
verified customer information without safeguards.

### 5.2 communicationConsents

Fields:

- _id
- customerId
- channel
- purpose
- status
- source
- consentTextVersion
- grantedAt
- revokedAt
- createdAt

Consent changes must be auditable.

## 6. Booking Collections

### 6.1 bookings

Fields:

- _id
- bookingReference
- customerId
- customerSnapshot
- resourceId
- memberId
- reservationId
- source
- startTime
- endTime
- durationMinutes
- status
- pricingSnapshot
- paymentPreference
- paymentStatus
- promotionId
- cancellationPolicySnapshot
- expiresAt
- approvedAt
- approvedBy
- cancellationReason
- createdAt
- updatedAt

Sources:

- ONLINE
- MANUAL

Statuses:

- PENDING
- CONFIRMED
- REJECTED
- ONGOING
- COMPLETED
- CANCELLATION_REQUESTED
- CANCELLED
- EXPIRED
- NO_SHOW

Indexes:

- Unique bookingReference.
- resourceId, startTime, endTime.
- status and expiresAt.
- customerId and createdAt.

### 6.2 resourceReservations

Fields:

- _id
- resourceId
- sourceType
- sourceId
- startTime
- endTime
- status
- expiresAt
- releasedAt
- createdAt
- updatedAt

Source types:

- BOOKING
- SESSION
- TOURNAMENT
- MAINTENANCE

Statuses:

- HELD
- CONFIRMED
- ACTIVE
- RELEASED
- EXPIRED
- CANCELLED

Indexes:

- resourceId, status, startTime, endTime.
- sourceType and sourceId.

Expired holds must not block new reservations.

Business expiry must be processed explicitly.
TTL deletion is not a replacement for business logic.

### 6.3 sessions

Fields:

- _id
- sessionReference
- resourceId
- bookingId
- customerId
- memberId
- reservationId
- sessionType
- startTime
- expectedEndTime
- endTime
- durationMinutes
- billableMinutes
- billingSnapshot
- playingAmountPaise
- refreshmentAmountPaise
- discountAmountPaise
- totalAmountPaise
- paymentStatus
- status
- createdAt
- updatedAt

Session types:

- WALK_IN
- BOOKED

Statuses:

- ACTIVE
- COMPLETED
- CANCELLED

Indexes:

- Unique sessionReference.
- resourceId and status.
- customerId and startTime.
- Partial unique index preventing multiple
  active sessions on the same resource.

## 7. Membership Collections

### 7.1 members

Fields:

- _id
- memberCode
- customerId
- fullName
- phone
- email
- profileImageId
- qrTokenHash
- publicProfileConsent
- status
- joinedAt
- createdAt
- updatedAt

Indexes:

- Unique memberCode.
- Unique customerId where applicable.
- Unique qrTokenHash where present.

### 7.2 membershipPlans

Fields:

- _id
- name
- description
- pricePaise
- durationValue
- durationUnit
- benefits
- terms
- displayOrder
- isActive
- createdAt
- updatedAt

### 7.3 memberships

Fields:

- _id
- membershipReference
- memberId
- planId
- planSnapshot
- startDate
- endDate
- status
- paymentStatus
- source
- renewedFrom
- approvedBy
- approvedAt
- createdAt
- updatedAt

Statuses:

- PENDING
- ACTIVE
- EXPIRED
- SUSPENDED
- CANCELLED
- REJECTED

### 7.4 membershipUsage

Fields:

- _id
- membershipId
- benefitId
- sourceType
- sourceId
- usageValue
- discountAmountPaise
- usagePeriod
- status
- createdAt

Membership benefit redemption must be atomic
to prevent duplicate usage.

## 8. Financial Collections

### 8.1 payments

Fields:

- _id
- paymentReference
- sourceType
- sourceId
- customerId
- amountPaise
- currency
- method
- provider
- providerOrderId
- providerPaymentId
- idempotencyKey
- status
- paidAt
- recordedBy
- createdAt
- updatedAt

Methods:

- ONLINE
- CASH
- UPI

Statuses:

- PENDING
- AUTHORIZED
- PAID
- FAILED
- CANCELLED
- PARTIALLY_REFUNDED
- REFUNDED

Indexes:

- Unique paymentReference.
- Unique providerPaymentId where present.
- Unique idempotencyKey where applicable.
- sourceType and sourceId.
- status and paidAt.

### 8.2 paymentAllocations

Fields:

- _id
- paymentId
- invoiceId
- sourceType
- sourceId
- allocatedAmountPaise
- createdAt

Used to allocate payments without
double-counting collected revenue.

### 8.3 refunds

Fields:

- _id
- refundReference
- paymentId
- amountPaise
- reason
- refundType
- providerRefundId
- status
- initiatedBy
- processedAt
- createdAt
- updatedAt

Total successful and reserved refund amounts
must not exceed the refundable payment amount.

### 8.4 invoices

Fields:

- _id
- invoiceNumber
- documentType
- sourceType
- sourceId
- customerSnapshot
- lineItems
- subtotalPaise
- discountPaise
- taxPaise
- totalPaise
- paidAmountPaise
- balanceAmountPaise
- paymentIds
- status
- pdfStorageReference
- issuedAt
- createdAt

Indexes:

- Unique invoiceNumber.
- sourceType and sourceId.
- issuedAt.

Issued financial documents must be preserved.
Corrections require auditable adjustments.

### 8.5 counters

Fields:

- _id
- sequenceName
- sequenceValue
- updatedAt

Used for atomic generation of sequential
business document identifiers where required.

## 9. Tournament Collections

### 9.1 tournaments

Fields:

- _id
- name
- slug
- description
- categoryId
- bannerImageId
- format
- registrationFeePaise
- maximumParticipants
- registrationDeadline
- startDate
- endDate
- rules
- prizes
- scoringConfiguration
- status
- winnerId
- createdAt
- updatedAt

### 9.2 tournamentRegistrations

Fields:

- _id
- registrationReference
- tournamentId
- customerId
- memberId
- participantSnapshot
- feePaise
- discountPaise
- paymentStatus
- status
- seed
- registeredAt

### 9.3 tournamentMatches

Fields:

- _id
- tournamentId
- stage
- round
- matchNumber
- participantOneId
- participantTwoId
- resourceId
- reservationId
- scheduledStart
- scheduledEnd
- bestOf
- frames
- scores
- winnerId
- nextMatchId
- status
- createdAt
- updatedAt

### 9.4 tournamentScoreHistory

Fields:

- _id
- matchId
- previousScore
- updatedScore
- reason
- updatedBy
- createdAt

Format-specific fields for double elimination
and league standings will be finalized during
tournament implementation.

## 10. Promotion Collections

### 10.1 promotions

Fields:

- _id
- name
- couponCode
- promotionType
- discountType
- discountValue
- applicableCategories
- applicableResources
- validFrom
- validUntil
- usageLimit
- perCustomerLimit
- allowStacking
- status
- createdAt
- updatedAt

### 10.2 promotionRedemptions

Fields:

- _id
- promotionId
- customerId
- memberId
- sourceType
- sourceId
- discountAmountPaise
- status
- createdAt

## 11. Refreshment Collections

### 11.1 menuItems

Fields:

- _id
- name
- category
- description
- pricePaise
- imageId
- isAvailable
- createdAt
- updatedAt

### 11.2 refreshmentOrders

Fields:

- _id
- orderReference
- sessionId
- customerId
- items
- totalAmountPaise
- paymentStatus
- status
- createdAt
- updatedAt

Order items must preserve product name,
quantity and price snapshots.

## 12. Expense Collections

### 12.1 expenseCategories

Fields:

- _id
- name
- description
- isActive

### 12.2 expenses

Fields:

- _id
- categoryId
- title
- description
- amountPaise
- paidAmountPaise
- expenseDate
- paymentMethod
- receiptImageId
- recurringExpenseId
- status
- notes
- createdAt
- updatedAt

### 12.3 recurringExpenses

Fields:

- _id
- categoryId
- title
- amountPaise
- frequency
- nextDueDate
- reminderConfiguration
- isActive
- createdAt
- updatedAt

## 13. Website Collections

### 13.1 products

Fields:

- _id
- name
- category
- description
- images
- optionalPricePaise
- displayOrder
- isVisible
- createdAt
- updatedAt

### 13.2 inquiries

Fields:

- _id
- customerId
- name
- phone
- email
- productId
- message
- status
- adminNotes
- createdAt
- updatedAt

### 13.3 reviews

Fields:

- _id
- customerId
- displayName
- rating
- feedback
- moderationStatus
- moderatedBy
- moderatedAt
- createdAt
- updatedAt

### 13.4 media

Fields:

- _id
- provider
- providerPublicId
- secureUrl
- mediaType
- width
- height
- fileSize
- altText
- categoryId
- displayOrder
- isVisible
- createdAt

### 13.5 galleryCategories

Fields:

- _id
- name
- slug
- displayOrder
- isVisible

### 13.6 websiteContent

Fields:

- _id
- sectionKey
- draftContent
- publishedContent
- version
- publishedAt
- updatedBy
- updatedAt

### 13.7 announcements

Fields:

- _id
- title
- description
- bannerImageId
- validFrom
- validUntil
- isVisible
- createdAt
- updatedAt

## 14. Maintenance and Settings

### 14.1 maintenanceRecords

Fields:

- _id
- resourceId
- reservationId
- maintenanceType
- description
- startTime
- endTime
- expenseId
- status
- autoReactivate
- createdAt
- updatedAt

### 14.2 operatingSchedules

Fields:

- _id
- scheduleType
- dayOfWeek
- specificDate
- openingTime
- closingTime
- isClosed
- reason

### 14.3 settings

Fields:

- _id
- settingKey
- settingValue
- description
- updatedBy
- updatedAt

Unique index on settingKey.

## 15. Communication Collections

### 15.1 notifications

Fields:

- _id
- recipientType
- recipientId
- channel
- eventType
- templateId
- status
- providerMessageId
- attempts
- nextRetryAt
- sentAt
- failureReason
- createdAt

### 15.2 messageTemplates

Fields:

- _id
- name
- channel
- purpose
- subject
- content
- variables
- providerTemplateId
- approvalStatus
- isActive
- createdAt
- updatedAt

### 15.3 broadcastCampaigns

Fields:

- _id
- campaignReference
- name
- channels
- templateId
- audienceFilters
- scheduledAt
- status
- recipientCount
- sentCount
- deliveredCount
- failedCount
- skippedCount
- createdBy
- createdAt
- updatedAt

### 15.4 broadcastRecipients

Fields:

- _id
- campaignId
- customerId
- channel
- status
- providerMessageId
- attempts
- sentAt
- deliveredAt
- readAt
- failureReason
- createdAt
- updatedAt

Unique compound index:

campaignId + customerId + channel

## 16. System Collections

### 16.1 auditLogs

Fields:

- _id
- actorId
- actorType
- action
- entityType
- entityId
- sanitizedChanges
- requestId
- ipAddress
- createdAt

### 16.2 webhookEvents

Fields:

- _id
- provider
- providerEventId
- eventType
- sanitizedPayload
- status
- attempts
- receivedAt
- processedAt

Unique compound index:

provider + providerEventId

### 16.3 outboxEvents

Fields:

- _id
- eventId
- eventType
- aggregateType
- aggregateId
- payload
- status
- attempts
- nextRetryAt
- createdAt
- publishedAt

Unique index on eventId.

## 17. Entity Relationships

```mermaid
erDiagram
    CUSTOMERS ||--o{ BOOKINGS : creates
    CUSTOMERS ||--o{ SESSIONS : attends
    CUSTOMERS ||--o| MEMBERS : becomes
    RESOURCE_CATEGORIES ||--o{ RESOURCES : contains
    RESOURCES ||--o{ RESOURCE_RESERVATIONS : has
    RESOURCES ||--o{ BOOKINGS : receives
    RESOURCES ||--o{ SESSIONS : hosts
    MEMBERS ||--o{ MEMBERSHIPS : purchases
    MEMBERSHIP_PLANS ||--o{ MEMBERSHIPS : defines
    MEMBERSHIPS ||--o{ MEMBERSHIP_USAGE : records
    PAYMENTS ||--o{ REFUNDS : supports
    PAYMENTS ||--o{ PAYMENT_ALLOCATIONS : allocates
    INVOICES ||--o{ PAYMENT_ALLOCATIONS : receives
    TOURNAMENTS ||--o{ TOURNAMENT_REGISTRATIONS : accepts
    TOURNAMENTS ||--o{ TOURNAMENT_MATCHES : contains
    SESSIONS ||--o{ REFRESHMENT_ORDERS : includes
    BROADCAST_CAMPAIGNS ||--o{ BROADCAST_RECIPIENTS : contains
    CUSTOMERS ||--o{ BROADCAST_RECIPIENTS : receives
```

## 18. Data Integrity Rules

- Prevent overlapping resource reservations.
- Use transactions for critical multi-document writes.
- Prevent duplicate payment processing.
- Prevent excessive refunds.
- Preserve historical price snapshots.
- Prevent duplicate membership benefit redemption.
- Normalize customer phone numbers.
- Preserve financial history.
- Validate all status transitions.
- Avoid deleting referenced business records.
- Recheck marketing consent before sending messages.

## 19. Data Security

- Restrict database network access.
- Use least-privilege database credentials.
- Encrypt sensitive information where required.
- Protect authentication secrets.
- Redact personal data from logs.
- Restrict access to customer information.
- Maintain backup and recovery procedures.

## 20. Implementation Notes

This document defines the initial logical schema.

Actual Mongoose schemas, field types, validation,
required fields, indexes, transaction boundaries
and migration procedures will be finalized
and tested during implementation.

## Day 4 — Database Infrastructure Implementation

### MongoDB configuration

| Property       | Value                   |
| -------------- | ----------------------- |
| Server version | 8.0.40                  |
| ODM            | Mongoose 9.13.6         |
| Database       | goodshotclub            |
| Replica set    | rs0                     |
| Local topology | Single-node replica set |
| Host port      | 27017                   |
| Persistence    | Docker named volumes    |

### Redis configuration

| Property                | Value               |
| ----------------------- | ------------------- |
| Server version          | 7.4.12              |
| Client                  | ioredis 5.11.1      |
| Host port               | 6379                |
| Append-only persistence | Enabled             |
| Append fsync policy     | everysec            |
| Maximum memory policy   | noeviction          |
| Persistence             | Docker named volume |

### Persistent volumes

- `goodshotclub_mongodb_data`
- `goodshotclub_mongodb_config`
- `goodshotclub_redis_data`

### Transaction verification

MongoDB transaction support was manually verified using an isolated temporary collection.

The following scenarios passed:

1. Committed document insertion.
2. Aborted document insertion.
3. Atomic rollback of an update and an insertion within the same transaction.
4. Temporary collection cleanup.

### Data consistency requirements

MongoDB remains the authoritative data store.

Future booking transactions must enforce resource-level concurrency control before checking overlapping reservations.

Financial operations must use integer monetary values and appropriate idempotency controls.

Redis persistence does not replace authoritative database storage or independent backups.

### Implementation status

Database connectivity, connection lifecycle management and transaction support are implemented.

Business collections, Mongoose schemas, indexes, migrations and production backup procedures remain to be implemented.

## Implemented Authentication Collections

### owners

Stores the single authorized club owner account.

| Field             | Type         | Description                  |
| ----------------- | ------------ | ---------------------------- |
| _id               | ObjectId     | Owner identifier             |
| name              | String       | Owner name                   |
| email             | String       | Normalized unique email      |
| passwordHash      | String       | Argon2id password hash       |
| role              | String       | Immutable owner role         |
| status            | String       | active or inactive           |
| lastLoginAt       | Date or null | Most recent successful login |
| passwordChangedAt | Date         | Password change timestamp    |
| createdAt         | Date         | Creation timestamp           |
| updatedAt         | Date         | Update timestamp             |

Indexes:

- _id_: Default primary index.
- owner_email_unique: Unique index on email.
- single_owner_unique: Unique index on role.

The password hash is excluded from default query selection.

Owner creation is restricted to the internal provisioning CLI.
No public owner registration endpoint exists.

### auth_sessions

Stores server-side authentication sessions.

| Field            | Type           | Description                   |
| ---------------- | -------------- | ----------------------------- |
| _id              | ObjectId       | Session identifier            |
| ownerId          | ObjectId       | Associated owner              |
| refreshTokenHash | String         | SHA-256 refresh token hash    |
| expiresAt        | Date           | Absolute session expiration   |
| lastUsedAt       | Date           | Most recent refresh timestamp |
| revokedAt        | Date or null   | Session revocation timestamp  |
| revocationReason | String or null | Reason for revocation         |
| createdAt        | Date           | Creation timestamp            |
| updatedAt        | Date           | Update timestamp              |

Supported revocation reasons:

- logout
- token_reuse
- password_changed
- account_disabled
- manual

Indexes:

- _id_: Default primary index.
- owner_active_sessions: Compound index on ownerId and revokedAt.
- session_expiration_ttl: TTL index on expiresAt with expireAfterSeconds 0.

Raw refresh tokens are not stored in MongoDB.

Refresh token rotation uses a conditional atomic database update.

Expired sessions are rejected by application-level checks.
The MongoDB TTL index provides eventual physical cleanup.

All database timestamps are stored in UTC.

### Redis Authentication Keys

Key pattern: gsc:auth:login:ip:{hashed-ip}

Purpose: Login request rate limiting.

The key stores an atomic request counter with a 900-second expiration.
Redis is not the authoritative store for owner accounts or sessions.

## Resource and Club Configuration Collections

Implemented during Phase 1, Day 6.

### resources

Stores physical club resources, including snooker
tables, pool tables and PlayStation consoles.

Fields:

- _id
- name
- code
- type
- description
- status
- pricing.hourlyRatePaise
- pricing.currency
- bookingOptions.onlineBookingEnabled
- bookingOptions.offlineBookingEnabled
- displayOrder
- archivedAt
- createdAt
- updatedAt
- __v

Indexes:

- resource_code_unique: unique index on code
- resource_status_display_order:
  status, displayOrder, _id
- resource_type_status_display_order:
  type, status, displayOrder, _id

Optimistic concurrency is enabled.

Resources are archived rather than permanently deleted
during normal application operations.

### club_settings

Stores the singleton club configuration.

Fields:

- _id
- key
- clubName
- timezone
- operatingHours
- bookingPolicy
- createdAt
- updatedAt
- __v

The singleton key is primary.

Indexes:

- club_settings_key_unique: unique index on key

Configuration updates use version-based conditional
updates to prevent overlapping writes from silently
overwriting one another.

### Initial inventory

| Code    | Name              | Type    |
| ------- | ----------------- | ------- |
| SNK-001 | Snooker Table 1   | snooker |
| POL-001 | Pool Table 1      | pool    |
| PS5-001 | PlayStation 5 - 1 | ps5     |

Initial resources are inactive and unpriced until
the owner configures actual pricing.

### Initial configuration

- Club name: Good Shot Club
- Timezone: Asia/Kolkata
- Operating hours: 10:00 to 23:00 daily
- Minimum booking duration: 60 minutes
- Booking slot interval: 60 minutes
- Advance booking window: 7 days
- Pending booking expiration: 15 minutes
- Online booking: enabled
- Offline booking: enabled

The advance booking window and pending expiration
are configurable development defaults.

### Provisioning

The provisioning CLI creates missing initial records
without overwriting existing owner configuration.

Sequential executions are idempotent.

Provisioning is not an all-or-nothing transaction
and should be executed by a single administrator.

## Booking Engine Collections

### bookings

Stores online and offline booking records.

Principal fields:

- reference
- resource snapshot
- customer information
- source
- status
- paymentStatus
- startAt
- endAt
- durationMinutes
- pricing
- notes
- pendingExpiresAt
- createdAt
- updatedAt

All monetary values are stored as integer paise.

All booking timestamps are stored in UTC.

Resource snapshots preserve resource identity at booking creation.

Indexes:

| Index                      | Purpose                         |
| -------------------------- | ------------------------------- |
| booking_reference_unique   | Unique booking reference        |
| booking_resource_start     | Resource booking queries        |
| booking_status_start       | Status-based booking queries    |
| booking_pending_expiration | Pending expiration queries      |
| booking_customer_history   | Customer booking history        |
| booking_created_order      | Stable chronological pagination |

### reservations

Stores resource occupancy independently of booking records.

Principal fields:

- resourceId
- source
- sourceId
- status
- startAt
- endAt
- expiresAt
- releasedAt
- createdAt
- updatedAt

Reservation statuses:

- held
- confirmed
- released

Reservation sources:

- booking
- walk_in
- maintenance
- tournament

Indexes:

| Index                              | Purpose                               |
| ---------------------------------- | ------------------------------------- |
| reservation_source_resource_unique | Prevent duplicate source reservations |
| reservation_resource_overlap       | Resource overlap queries              |
| reservation_hold_expiration        | Expired hold queries                  |

Expired holds are excluded from blocking reservation queries.

Reservation records are retained for historical purposes.
No TTL deletion is used for reservation lifecycle management.

### resource_locks

Provides a shared transaction coordination document per resource.

Principal fields:

- resourceId
- version
- createdAt
- updatedAt

The resource_lock_unique index ensures one lock per resource.

Booking transactions acquire the resource lock by incrementing its
version before checking reservation conflicts.

All future reservation-writing workflows must follow the same
resource locking protocol.

### Transactional Consistency

Booking and reservation creation occur inside one MongoDB
transaction.

A failed transaction must not leave partially created booking
or reservation records.

MongoDB replica set support is required.

## Day 8 Database Extensions

### Booking Lifecycle Fields

The bookings collection includes the following additional lifecycle fields.

| Field              | Type           | Default |
| ------------------ | -------------- | ------- |
| approvedAt         | Date or null   | null    |
| rejectedAt         | Date or null   | null    |
| cancelledAt        | Date or null   | null    |
| expiredAt          | Date or null   | null    |
| startedAt          | Date or null   | null    |
| completedAt        | Date or null   | null    |
| noShowAt           | Date or null   | null    |
| rejectionReason    | String or null | null    |
| cancellationReason | String or null | null    |
| noShowReason       | String or null | null    |

Lifecycle timestamps record successful transitions.

### Booking and Reservation State Mapping

| Booking Status | Reservation Status |
| -------------- | ------------------ |
| pending        | held               |
| confirmed      | confirmed          |
| ongoing        | confirmed          |
| rejected       | released           |
| cancelled      | released           |
| expired        | released           |
| completed      | released           |
| no_show        | released           |

Booking and reservation records must remain consistent with respect to resource identity, scheduled interval, expiration and release state.

### Walk-in Collection

Collection name: `walk_ins`

The collection stores immediate sessions created by the club owner.

| Field                   | Type                               |
| ----------------------- | ---------------------------------- |
| _id                     | ObjectId                           |
| reference               | String                             |
| resource                | Embedded resource snapshot         |
| customer                | Embedded customer snapshot or null |
| status                  | ongoing or completed               |
| paymentStatus           | Payment status enum                |
| startAt                 | Date                               |
| plannedEndAt            | Date                               |
| completedAt             | Date or null                       |
| plannedDurationMinutes  | Integer                            |
| actualDurationMinutes   | Integer or null                    |
| billableDurationMinutes | Integer or null                    |
| pricing                 | Embedded pricing snapshot          |
| notes                   | String                             |
| createdAt               | Date                               |
| updatedAt               | Date                               |
| __v                     | Number                             |

Resource snapshots include resourceId, name, code and type.

Customer snapshots include name, normalized phone number and optional email.

Pricing snapshots include hourlyRatePaise, subtotalPaise, discountPaise, totalPaise and currency.

### Walk-in Indexes

- Unique index on reference.
- Partial unique index on resource.resourceId for ongoing sessions.
- Compound index on status and startAt.
- Compound index on customer.phone and createdAt.
- Compound index on createdAt and _id for deterministic pagination.

The partial unique index prevents multiple ongoing walk-ins for the same resource.

Cross-module occupancy protection additionally prevents simultaneous ongoing bookings and walk-ins through transactional service-level checks.

### Walk-in Reservation Relationship

Each walk-in has exactly one associated reservation.

The reservation source is `walk_in`, and sourceId references the walk-in document.

Ongoing walk-ins have confirmed reservations.

Completed walk-ins have released reservations.

The original planned reservation interval is retained for historical consistency.

### Transactional Resource Locking

The resource_locks collection provides a shared serialization mechanism for booking and walk-in operations.

Resource locks are acquired within MongoDB transactions before reservation conflict and occupancy checks.

Booking lifecycle transitions and walk-in completion update the session and associated reservation atomically.

### Club Settings Validation Fix

Immutable club settings fields key and timezone remain required and immutable.

Schema-level defaults were removed from these fields to address an observed Mongoose hydration validation issue.

The initialization service explicitly supplies the singleton key and default timezone when creating settings.

Fresh provisioning and repeated provisioning were verified successfully.

### Database Consistency Requirements

- Every booking and walk-in must have exactly one associated reservation.
- Reservation resource identity must match its source record.
- Blocking reservation intervals must not overlap for the same resource.
- Pending booking expiration must match its reservation expiration.
- Released reservations must have a release timestamp.
- A resource cannot have multiple ongoing sessions across booking and walk-in modules.

### Production Index Management

Production environments disable automatic index creation.

Required collection indexes must be explicitly provisioned and verified before production traffic is accepted.
