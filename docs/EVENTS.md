# GoodShotClub — Events and Background Jobs

## 1. Overview

GoodShotClub uses asynchronous processing
for scheduled operations, notifications,
financial reconciliation and other tasks
that should not block HTTP requests.

Technologies:

- Redis
- BullMQ
- Socket.IO
- MongoDB Transactional Outbox

## 2. Event Architecture

```mermaid
flowchart LR
    API --> Transaction
    Transaction --> BusinessData[(Business Data)]
    Transaction --> Outbox[(Outbox Events)]
    Outbox --> Dispatcher
    Dispatcher --> Queue[BullMQ]
    Queue --> Worker
    Worker --> Provider[External Services]
    Worker --> Database[(MongoDB)]
```

## 3. Event Contract

Example internal event:

```json
{
  "eventId": "unique_event_id",
  "eventType": "booking.created",
  "eventVersion": 1,
  "aggregateType": "BOOKING",
  "aggregateId": "booking_id",
  "occurredAt": "2026-12-01T10:00:00.000Z",
  "correlationId": "request_id",
  "payload": {
    "bookingId": "booking_id"
  }
}
```

Events should contain identifiers rather
than unnecessary personal information.

## 4. Domain Events

### Booking Events

- booking.created
- booking.approved
- booking.rejected
- booking.cancelled
- booking.expired
- booking.rescheduled
- booking.no_show

### Reservation Events

- reservation.created
- reservation.confirmed
- reservation.released
- resource.availability_changed

### Session Events

- session.started
- session.extended
- session.ended
- session.settled

### Membership Events

- membership.created
- membership.approved
- membership.activated
- membership.renewed
- membership.expired
- membership.suspended
- membership.benefit_redeemed

### Payment Events

- payment.created
- payment.verified
- payment.failed
- payment.reconciled
- refund.requested
- refund.completed
- refund.failed

### Tournament Events

- tournament.created
- tournament.registration_created
- tournament.registration_approved
- tournament.fixtures_generated
- tournament.match_started
- tournament.score_updated
- tournament.match_completed
- tournament.completed

### Customer Events

- customer.created
- customer.updated
- customer.consent_updated
- customer.visit_completed

### Broadcast Events

- broadcast.created
- broadcast.scheduled
- broadcast.started
- broadcast.progress_updated
- broadcast.completed
- broadcast.cancelled

### Maintenance Events

- maintenance.scheduled
- maintenance.started
- maintenance.completed

## 5. Queue Structure

Proposed queues:

| Queue         | Responsibility                  |
| ------------- | ------------------------------- |
| bookings      | Booking expiry and reminders    |
| reservations  | Reservation cleanup             |
| memberships   | Membership lifecycle            |
| payments      | Payment reconciliation          |
| refunds       | Refund processing               |
| invoices      | Invoice generation and delivery |
| notifications | Transactional notifications     |
| broadcasts    | Marketing campaigns             |
| customers     | CRM analytics                   |
| maintenance   | Resource maintenance            |
| expenses      | Recurring expenses              |
| reports       | Report generation               |
| media         | Media cleanup                   |
| outbox        | Event dispatch                  |

Queue boundaries may be adjusted based on
actual processing and scaling requirements.

## 6. Booking Jobs

| Job                  | Purpose                           |
| -------------------- | --------------------------------- |
| booking.expire       | Expire pending booking            |
| booking.reminder.24h | Send 24-hour reminder             |
| booking.reminder.1h  | Send one-hour reminder            |
| booking.noShow.check | Check arrival status              |
| booking.reconcile    | Repair inconsistent booking state |
| reservation.cleanup  | Reconcile expired reservations    |

### Booking Expiry

1. Load booking from MongoDB.
2. Verify current booking status.
3. Verify expiry timestamp.
4. Expire booking transactionally.
5. Release reservation.
6. Initiate applicable refund.
7. Create notification event.

The job must not expire an already confirmed booking.

### Booking Reminders

Before sending:

- Verify booking is confirmed.
- Verify booking has not been cancelled.
- Verify reminder time is still applicable.
- Prevent duplicate delivery.

## 7. Membership Jobs

- membership.expire
- membership.renewal.reminder
- membership.usage.reset
- membership.card.generate
- membership.card.deliver

Expiry must be based on authoritative
membership validity dates.

Usage reset must respect the configured
benefit period and avoid duplicate resets.

## 8. Financial Jobs

- payment.reconcile
- webhook.process
- refund.process
- refund.reconcile
- invoice.generate
- invoice.deliver

Financial operations must be idempotent.

External payment operations with ambiguous
results must be reconciled before retrying.

## 9. CRM Jobs

- customer.analytics.refresh
- customer.segment.refresh

Customer spending must be derived from
verified financial records.

Customer visit counts must be derived
from qualifying completed sessions.

Refunds must be considered in spending analytics.

## 10. Broadcast Jobs

- broadcast.schedule
- broadcast.prepare
- broadcast.send.whatsapp
- broadcast.send.email
- broadcast.retry
- broadcast.reconcile
- broadcast.finalize

### Broadcast Processing Flow

1. Administrator creates campaign.
2. Administrator selects audience.
3. System generates audience preview.
4. Campaign is scheduled or submitted.
5. Eligible recipients are persisted.
6. Recipient jobs are created.
7. Consent is checked again before delivery.
8. Provider rate limits are respected.
9. Delivery results are recorded.
10. Campaign summary is finalized.

### Campaign Statuses

- DRAFT
- SCHEDULED
- QUEUED
- PROCESSING
- COMPLETED
- PARTIAL_FAILURE
- FAILED
- CANCELLED

### Recipient Statuses

- PENDING
- QUEUED
- SENT
- DELIVERED
- READ
- FAILED
- SKIPPED
- CANCELLED
- UNKNOWN

Read and delivery tracking depends on
provider capabilities.

Cancellation prevents future sends but
cannot recall already delivered messages.

## 11. Other Background Jobs

### Maintenance

- maintenance.start
- maintenance.complete
- maintenance.reminder

### Expenses

- expense.recurring.create
- expense.due.reminder

### Promotions

- promotion.activate
- promotion.expire

### Reports

- report.generate

### Notifications

- notification.retry

### Media

- media.cleanup

### Outbox

- outbox.dispatch

## 12. Retry Strategy

Proposed default retry configuration:

- Maximum attempts: 5
- Initial delay: 30 seconds
- Exponential backoff
- Random jitter where supported

Retryable failures:

- Temporary network errors.
- Provider rate limits.
- Temporary service unavailability.

Non-retryable failures:

- Invalid destination.
- Invalid request data.
- Revoked marketing consent.
- Permanent provider rejection.

Ambiguous provider acceptance must be
reconciled instead of blindly retried.

## 13. Idempotency

Every critical job must be safe to process
more than once.

Approaches:

- Deterministic job identifiers.
- Unique database indexes.
- Processed event records.
- Atomic status transitions.
- Provider idempotency keys where supported.
- Transactional business updates.

BullMQ job identifiers alone are not
sufficient for permanent deduplication.

## 14. Transactional Outbox

Business operations and outbox events
must be committed together.

The dispatcher reads unpublished events
and publishes corresponding queue jobs.

If publishing succeeds but marking the event
as published fails, duplicate delivery may occur.

Workers must handle duplicate events safely.

The architecture provides at-least-once
processing, not exactly-once delivery.

## 15. Socket.IO Events

### Public Events

- resource:availability
- tournament:score
- tournament:result

### Administrator Events

- booking:created
- booking:updated
- booking:expired
- session:started
- session:ended
- session:extended
- payment:updated
- refund:updated
- membership:created
- membership:updated
- customer:created
- broadcast:progress
- broadcast:completed
- notification:new
- maintenance:updated
- analytics:invalidate

### Verified Customer Events

- booking:updated
- payment:updated
- refund:updated

Customer-specific events must only be delivered
to authorized customer rooms.

## 16. Socket Rooms

- admin
- availability:{date}
- tournament:{tournamentId}
- booking:{bookingId}

Room access must be validated by the server.

Public tournament rooms must expose only
published tournament information.

## 17. Real-Time Recovery

Socket messages are not authoritative
financial or booking records.

When clients reconnect:

1. Reauthenticate where required.
2. Rejoin authorized rooms.
3. Refetch current REST API data.
4. Resume receiving live updates.

## 18. Notification Rules

Transactional notifications are separate
from marketing communications.

Marketing messages require appropriate consent.

Unsubscribed customers must be excluded
from future marketing delivery.

WhatsApp messages must comply with provider
template and business messaging requirements.

## 19. Monitoring

Track:

- Waiting jobs.
- Active jobs.
- Completed jobs.
- Failed jobs.
- Delayed jobs.
- Retry counts.
- Queue processing latency.
- Outbox publication delays.
- Provider delivery failures.

Persistent failures must generate
administrator or operational alerts.

## 20. Implementation Status

Queue definitions, workers, event handlers
and Socket.IO connections are planned.

Actual retry limits, concurrency settings
and provider rate limits will be configured
and tested during implementation.
