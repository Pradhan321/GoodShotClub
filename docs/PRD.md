# GoodShotClub — Product Requirements Document

## 1. Document Information

- Project: GoodShotClub
- Version: 1.0
- Developer: Avinash Pradhan
- Project Type: Full Stack Club Management Platform
- Status: Under Development
- Business Type: Snooker, Pool and PS5 Gaming Club

## 2. Business Information

- Club Name: GoodShotClub
- Location: Slag Road, Behind Jammu Hanuman Mandir,
  New Sitaram Dera, Golmuri, Jamshedpur,
  Jharkhand - 831003, India
- Contact Number: +91 7782926840
- WhatsApp Number: +91 7782926840
- Instagram: @goodshotclub.jsr
- Operating Days: Monday to Sunday
- Operating Hours: 10:00 AM to 11:00 PM
- Timezone: Asia/Kolkata
- Currency: INR

### Initial Gaming Resources

| Resource           | Quantity |
| ------------------ | -------: |
| Snooker Table      |        1 |
| Pool Table         |        1 |
| PS5 Gaming Station |        1 |

The administrator must be able to add, update,
deactivate and archive gaming resources.

### Facilities

- Air conditioning
- Seating area
- Wi-Fi
- Tea and coffee
- Limited parking

## 3. Product Vision

Develop a centralized digital platform that improves
customer experience, automates club operations and
provides the owner with complete control over business
activities.

## 4. Product Objectives

- Enable online resource booking.
- Prevent conflicting reservations.
- Digitize walk-in session management.
- Automate membership management.
- Manage tournaments and live scores.
- Simplify payments, billing and refunds.
- Maintain accurate financial records.
- Improve customer retention.
- Automate customer communication.
- Provide business analytics.
- Reduce manual administrative work.

## 5. User Types

### 5.1 Guest Visitor

A visitor can:

- Browse the website.
- View gaming resources and availability.
- Request a booking.
- Make online payments.
- Apply for membership.
- Register for tournaments.
- Track bookings through secure verification.
- View public member profiles.
- Browse products and submit inquiries.
- Submit reviews.
- View club facilities and gallery.

General visitors are not required to register
or create an account.

### 5.2 Club Member

A member has a membership profile created
during the membership application process.

Members can:

- Receive membership benefits.
- Receive a digital membership card.
- Verify membership through secure mechanisms.
- Renew membership.
- Participate in tournaments.
- Receive applicable booking discounts.

A separate member login portal is not required.

### 5.3 Administrator

The club owner is the authorized administrator.

The administrator can manage all business
operations through a secure dashboard.

Public administrator registration is prohibited.

## 6. Functional Requirements

### FR-01: Public Website

The website must include:

- Homepage
- About Us
- Gaming Resources
- Booking
- Membership
- Current Members
- Tournaments
- Products
- Gallery
- Reviews
- Contact Us
- Policies

The design must follow a premium dark theme
with gold or yellow accents.

The homepage must support an automatic image
slider using actual club photographs.

The website must be responsive and accessible.

### FR-02: Administrator Authentication

- Email and password authentication.
- Secure password hashing.
- JWT-based authentication.
- Secure session management.
- Two-factor authentication.
- Password recovery.
- Login attempt protection.
- Session revocation.
- Authentication audit logs.

### FR-03: Resource Management

The administrator can:

- Create resource categories.
- Add gaming resources.
- Update resource details.
- Configure hourly prices.
- Configure PS5 packages.
- Enable or disable resources.
- Schedule maintenance.
- Archive resources.

Historical booking records must be preserved.

### FR-04: Booking Management

Customers can book without creating an account.

Required booking information:

- Customer name
- Mobile number
- Resource
- Booking date
- Start time
- Duration
- Payment preference

Email may be provided for notifications.

Booking rules:

- Minimum booking duration: one hour.
- Hourly booking slots.
- Consecutive hours can be selected.
- Bookings must respect operating hours.
- Conflicting reservations are prohibited.
- Online bookings require administrator approval.
- Pending bookings temporarily reserve resources.
- Pending reservation expiry is configurable.
- Advance booking limits are configurable.

Supported booking statuses:

- PENDING
- CONFIRMED
- REJECTED
- ONGOING
- COMPLETED
- CANCELLATION_REQUESTED
- CANCELLED
- EXPIRED
- NO_SHOW

### FR-05: Walk-In Session Management

The administrator can:

- Start a walk-in session.
- Select an available resource.
- Optionally record customer details.
- Track session duration.
- Extend sessions when availability permits.
- Add refreshments.
- Apply membership benefits.
- Calculate charges.
- End sessions.
- Record payments.
- Generate invoices.

Walk-in sessions must not conflict with
confirmed bookings or other reservations.

### FR-06: Membership Management

The system must support:

- Monthly memberships.
- Quarterly memberships.
- Yearly memberships.
- Custom membership plans.
- Online and manual applications.
- Administrator approval.
- Membership renewal.
- Membership expiry.
- Configurable benefits.
- Membership usage tracking.
- Digital QR membership cards.
- Manual membership verification.

Membership benefits may include:

- Percentage discounts.
- Fixed discounts.
- Free playing hours.
- Resource-specific benefits.
- Priority booking.
- Tournament discounts.

Public member profiles must display only
approved public information, such as name
and profile photograph, with appropriate consent.

### FR-07: Tournament Management

The administrator can:

- Create tournaments.
- Configure registration fees.
- Set participant limits.
- Configure tournament rules.
- Approve registrations.
- Generate fixtures.
- Schedule matches.
- Assign gaming resources.
- Record live scores.
- Record final results.
- Manage winners and leaderboards.

Supported formats:

- Single elimination
- Double elimination
- Round robin
- League

Tournament registration does not require
a general customer account.

### FR-08: Payments and Refunds

Supported payment methods:

- Online payment through Razorpay
- Cash
- UPI at the club

Requirements:

- Server-side payment verification.
- Secure webhook processing.
- Duplicate payment prevention.
- Payment reconciliation.
- Full and partial refunds.
- Configurable cancellation policies.
- Refund status tracking.
- Payment history.

Booking status and payment status must
be maintained separately.

### FR-09: Invoices and Receipts

The system must support:

- Unique invoice numbers.
- PDF invoice generation.
- Printable receipts.
- Combined session and refreshment bills.
- Membership invoices.
- Tournament invoices.
- Partial payment tracking.
- Refund documentation.
- Email and WhatsApp delivery.
- Configurable tax settings.

Historical financial records must be preserved.

Tax settings must be verified before production use.

### FR-10: Product Showcase

The website must display club-related products.

Product information may include:

- Product name
- Category
- Description
- Images
- Optional price

Customers can submit product inquiries.

The initial system does not include:

- Shopping cart
- Product checkout
- Shipping management
- E-commerce inventory management

### FR-11: Review Management

- Visitors can submit ratings and reviews.
- Ratings must be between one and five.
- Reviews require administrator moderation.
- Only approved reviews appear publicly.
- The administrator can remove inappropriate reviews.

### FR-12: Gallery Management

- Upload photographs and videos.
- Organize media into categories.
- Update media descriptions.
- Configure display order.
- Publish or hide media.
- Delete unused media safely.

Media will be stored using Cloudinary.

### FR-13: Promotions and Offers

The administrator can configure:

- Percentage discounts.
- Fixed discounts.
- Coupon codes.
- Happy-hour offers.
- Seasonal offers.
- Membership promotions.
- Tournament promotions.
- Resource-specific offers.
- Validity periods.
- Redemption limits.

Discounts must be validated by the backend.

### FR-14: Refreshment Billing

- Create refreshment categories.
- Add menu items.
- Configure prices.
- Enable or disable menu items.
- Add items to ongoing sessions.
- Create standalone refreshment bills.
- Generate combined or separate invoices.
- Track refreshment sales.

Public food ordering and inventory management
are outside the initial scope.

### FR-15: Expense Management

- Create expense categories.
- Record daily expenses.
- Record one-time expenses.
- Configure recurring expenses.
- Upload supporting receipts.
- Track paid and unpaid expenses.
- Record partial payments.
- Generate expense reports.
- Compare revenue and expenses.

The module is intended for operational
financial management, not formal accounting.

### FR-16: Maintenance Management

- Schedule resource maintenance.
- Record emergency maintenance.
- Temporarily deactivate resources.
- Record repair history.
- Link maintenance expenses.
- Identify affected bookings.
- Manage rescheduling and refunds.
- Configure maintenance reminders.

Confirmed bookings must not be silently cancelled.

### FR-17: Customer Relationship Management

The system must maintain customer profiles
without requiring general customer accounts.

Online booking customer details are recorded
automatically.

Walk-in customer details are optional.

CRM features:

- Customer search and filtering.
- Visit history.
- Booking history.
- Membership information.
- Total spending.
- Preferred gaming resources.
- Last visit date.
- Customer segmentation.
- Customer notes.
- Marketing consent management.
- Customer data export.

### FR-18: Notifications and Broadcasts

Supported communication channels:

- Email
- WhatsApp Business API

Transactional notifications:

- Booking requests.
- Booking confirmations.
- Booking rejections.
- Booking cancellations.
- Payment confirmations.
- Refund updates.
- Membership expiry reminders.
- Tournament updates.
- Invoice delivery.

Marketing broadcasts:

- New facilities.
- Upcoming tournaments.
- Membership promotions.
- Special offers.
- Club announcements.

Broadcasts must support:

- Customer segmentation.
- Message templates.
- Scheduled delivery.
- Delivery tracking.
- Retry mechanisms.
- Unsubscribe management.
- Explicit marketing consent.

Marketing consent must not be mandatory
for making a booking.

### FR-19: Business Analytics and Reporting

The administrator can view:

- Daily revenue.
- Weekly revenue.
- Monthly revenue.
- Quarterly revenue.
- Yearly revenue.
- Custom date-range reports.
- Resource utilization.
- Booking statistics.
- Membership statistics.
- Tournament revenue.
- Refreshment revenue.
- Expense reports.
- Refund statistics.
- Customer retention.
- Payment method breakdown.

Reports must support PDF and Excel exports.

Revenue calculations must avoid double-counting.

### FR-20: Content and Settings Management

The administrator can manage:

- Homepage content.
- Hero images and buttons.
- Club information.
- Contact information.
- Announcements.
- Facilities.
- Operating hours.
- Holidays.
- Special opening hours.
- Pricing rules.
- Booking policies.
- Cancellation policies.
- Notification settings.
- Business configuration.

Content management must support draft
and published states where applicable.

## 7. Non-Functional Requirements

### Security

- Secure authentication.
- Role-based access control.
- Server-side validation.
- Rate limiting.
- Secure payment verification.
- Environment-based secret management.
- Audit logging.
- Customer data protection.
- HTTPS in production.

### Performance

Proposed performance targets:

- Routine API response p95 below 500 ms.
- Public website LCP at or below 2.5 seconds
  at the 75th percentile.
- Efficient database queries.
- Optimized media delivery.

These are targets, not measured results.

### Reliability

- Proposed availability target: 99.9%.
- Automated database backups.
- Background job retries.
- Duplicate operation prevention.
- Payment reconciliation.
- Documented disaster recovery.

### Accessibility

Target WCAG 2.2 AA accessibility compliance.

### Maintainability

- Modular architecture.
- Shared TypeScript configurations.
- Automated testing.
- Consistent code standards.
- Version-controlled documentation.

## 8. Business Constraints

- Single club location.
- Owner-only administrative access.
- No mandatory guest registration.
- No separate member login.
- Administrator-controlled pricing.
- Administrator approval for online bookings.
- Official launch after complete feature validation.

## 9. Out of Scope

- Multi-branch management.
- Native Android or iOS applications.
- Staff management and payroll.
- Full e-commerce checkout.
- Full inventory management.
- Formal accounting software.
- General customer authentication portal.

## 10. Pending Business Information

- Official club logo.
- Official email address.
- Actual gaming prices.
- Membership prices and benefits.
- Final cancellation and refund rules.
- GST applicability.
- Production domain.
- Razorpay production credentials.
- WhatsApp Business API configuration.

## 11. Success Criteria

The platform is ready for production when:

- Booking conflicts are prevented.
- Payments are securely verified.
- Membership benefits work correctly.
- Financial reports reconcile with payments.
- Customer information is protected.
- Notifications are reliable.
- Critical automated tests pass.
- Backup restoration is verified.
- The club owner approves the system.
