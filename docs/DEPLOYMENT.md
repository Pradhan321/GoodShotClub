# GoodShotClub — Deployment and Infrastructure

## 1. Deployment Objectives

- Reliable production availability.
- Secure infrastructure.
- Automated deployment.
- Independent application releases.
- Database backup and recovery.
- Operational monitoring.
- Cost-effective infrastructure.
- Future scalability.

## 2. Environments

### Development

Purpose:

- Local application development.
- Feature implementation.
- Debugging.
- Local integration testing.

Infrastructure:

- Local Node.js.
- Docker Desktop.
- Local MongoDB replica set.
- Local Redis.
- Razorpay test credentials.

### Staging

Purpose:

- Production-like testing.
- Integration verification.
- Owner acceptance testing.
- Deployment validation.

Staging must use separate credentials
and isolated business data.

### Production

Purpose:

- Real customer traffic.
- Live bookings.
- Live payments.
- Business operations.

Production must use secure credentials,
HTTPS and operational monitoring.

## 3. Proposed Hosting Architecture

| Component         | Proposed Provider                |
| ----------------- | -------------------------------- |
| Public Website    | Vercel or equivalent             |
| Admin Dashboard   | Vercel or equivalent             |
| Backend API       | Render or equivalent             |
| Background Worker | Render or equivalent             |
| MongoDB           | MongoDB Atlas                    |
| Redis             | Managed BullMQ-compatible Redis  |
| Media Storage     | Cloudinary                       |
| Payments          | Razorpay                         |
| Email             | SMTP provider                    |
| WhatsApp          | Meta WhatsApp Business Cloud API |
| CI/CD             | GitHub Actions                   |
| Error Monitoring  | Sentry or equivalent             |

Provider selection is provisional.

Commercial usage terms, service limits,
pricing and reliability must be verified
before purchasing production services.

## 4. Deployment Architecture

```mermaid
flowchart TD
    Customer --> CDN
    Owner --> CDN

    CDN --> Web[Public Website]
    CDN --> Admin[Admin Dashboard]

    Web --> API[Backend API]
    Admin --> API

    API --> Mongo[(MongoDB Atlas)]
    API --> Redis[(Managed Redis)]
    API --> Razorpay
    API --> Cloudinary

    Redis --> Worker[Background Worker]
    Worker --> Mongo
    Worker --> Email
    Worker --> WhatsApp

    API --> Monitoring
    Worker --> Monitoring
```

## 5. Proposed Domain Structure

Illustrative domain names:

- goodshotclub.com
- admin.goodshotclub.com
- api.goodshotclub.com

Domain availability and ownership have
not yet been verified.

All production domains must use HTTPS.

## 6. Local Infrastructure

Docker Compose will manage local infrastructure.

Planned services:

- MongoDB replica set.
- Redis.
- Optional local email testing service.
- Backend API container when required.
- Background worker container when required.

Docker volumes will preserve local database data.

Production database credentials must never
be used in local development.

## 7. Environment Variables

### Application

- NODE_ENV
- APP_TIMEZONE
- PORT
- WEB_URL
- ADMIN_URL
- API_URL

### Database

- MONGODB_URI
- REDIS_URL

### Authentication

- JWT_ACCESS_SECRET
- JWT_REFRESH_SECRET
- TOTP_ENCRYPTION_KEY

### Cloudinary

- CLOUDINARY_CLOUD_NAME
- CLOUDINARY_API_KEY
- CLOUDINARY_API_SECRET

### Razorpay

- RAZORPAY_KEY_ID
- RAZORPAY_KEY_SECRET
- RAZORPAY_WEBHOOK_SECRET

### Email

- SMTP_HOST
- SMTP_PORT
- SMTP_USER
- SMTP_PASSWORD
- EMAIL_FROM

### WhatsApp

- WHATSAPP_ACCESS_TOKEN
- WHATSAPP_PHONE_NUMBER_ID
- WHATSAPP_BUSINESS_ACCOUNT_ID
- WHATSAPP_VERIFY_TOKEN
- WHATSAPP_APP_SECRET

### Monitoring

- LOG_LEVEL
- SENTRY_DSN

## 8. Secret Management

- Never commit actual .env files.
- Commit only safe environment templates.
- Store production secrets in provider secret stores.
- Use separate secrets for each environment.
- Rotate compromised credentials immediately.
- Restrict access to deployment credentials.
- Redact secrets from logs.
- Avoid embedding server secrets in frontend bundles.

Vite-exposed environment variables must
contain only browser-safe configuration.

## 9. Docker Strategy

Production containers should use:

- Supported Node.js base images.
- Multi-stage builds.
- Minimal runtime dependencies.
- Non-root execution where practical.
- Health checks.
- Graceful shutdown.
- Explicit resource configuration.
- Reproducible dependency installation.

Container images must not contain
production environment secrets.

## 10. CI/CD Strategy

GitHub Actions will automate:

- Dependency installation.
- Formatting checks.
- Linting.
- Type checking.
- Automated tests.
- Application builds.
- Dependency security checks.
- Container builds where required.
- Deployment verification.

### Proposed Pipeline

```mermaid
flowchart TD
    Push[Git Push] --> Install
    Install --> Format
    Format --> Lint
    Lint --> Typecheck
    Typecheck --> Test
    Test --> Build
    Build --> Staging
    Staging --> SmokeTests
    SmokeTests --> Approval
    Approval --> Production
    Production --> HealthCheck
```

Production deployments require successful
verification and appropriate approval.

## 11. Deployment Procedure

### Before Deployment

- Review code changes.
- Verify automated tests.
- Verify dependency audit results.
- Verify environment configuration.
- Review database schema changes.
- Verify backup availability.
- Review rollback procedure.

### During Deployment

- Deploy compatible application versions.
- Apply required database changes safely.
- Start backend and worker services.
- Verify database connections.
- Verify Redis connections.
- Verify health endpoints.

### After Deployment

- Verify public website.
- Verify administrator authentication.
- Verify booking availability.
- Verify background worker processing.
- Verify payment integration.
- Verify monitoring.
- Perform smoke tests.

## 12. Database Deployment

MongoDB Atlas must be configured with:

- Restricted network access.
- Least-privilege database users.
- TLS connections.
- Replica set transaction support.
- Appropriate indexes.
- Monitoring.
- Automated backups.

Database changes must preserve historical
booking and financial information.

Destructive migrations require explicit
review and recovery planning.

## 13. Redis Deployment

Production Redis must support BullMQ requirements.

Requirements:

- Reliable persistence configuration.
- Appropriate memory capacity.
- Secure connections.
- Restricted access.
- Queue-compatible eviction policy.
- Monitoring.
- Connection retry handling.

A no-eviction policy is preferred for
critical queue workloads.

MongoDB remains the authoritative source
for business records.

## 14. Payment Deployment

Before enabling live payments:

- Complete Razorpay business verification.
- Configure live credentials.
- Configure webhook endpoint.
- Configure webhook signing secret.
- Verify payment signature validation.
- Verify payment reconciliation.
- Verify refund workflows.
- Verify cancellation policies.
- Test duplicate webhook handling.

Test and live payment credentials
must remain completely separate.

## 15. WhatsApp Deployment

Requirements:

- Meta business configuration.
- WhatsApp Business Account.
- Approved business phone number setup.
- Required access permissions.
- Secure access tokens.
- Verified webhook configuration.
- Approved message templates where required.
- Marketing consent enforcement.

The existing club WhatsApp number does not
automatically provide API access.

Provider setup and eligibility must be verified.

## 16. Email Deployment

Requirements:

- Official club email address.
- SMTP provider.
- Verified sender identity.
- SPF configuration.
- DKIM configuration.
- DMARC configuration.
- Bounce handling where supported.
- Delivery monitoring.

## 17. Monitoring and Observability

Monitor:

- API availability.
- API response latency.
- HTTP error rates.
- Database connections.
- Database query performance.
- Redis memory usage.
- Queue backlog.
- Failed background jobs.
- Payment reconciliation failures.
- Notification failures.
- Resource utilization.

Alerts must be actionable and avoid
exposing sensitive customer information.

## 18. Backup Strategy

Proposed backup policy:

- Daily database backups.
- Encrypted backup storage.
- Independent recovery copies where practical.
- Daily backup retention: 30 days.
- Monthly backup retention: 12 months.
- Backup failure alerts.
- Regular restoration testing.

Retention depends on business requirements,
provider capabilities and applicable obligations.

Media backup and recovery must be considered
separately from database backups.

## 19. Disaster Recovery

Proposed recovery targets:

- Recovery Point Objective: 24 hours.
- Recovery Time Objective: 4 hours.

These are planning targets, not guarantees.

### Recovery Procedure

1. Identify incident scope.
2. Restrict affected operations.
3. Preserve incident evidence.
4. Select a verified recovery point.
5. Restore into an isolated environment.
6. Validate database integrity.
7. Reconcile payment provider records.
8. Verify media references.
9. Restore application availability.
10. Monitor recovered services.
11. Document the incident.

Recovery targets must be tested before launch.

## 20. Rollback Strategy

- Maintain versioned application releases.
- Preserve previous deployment artifacts.
- Use backward-compatible schema changes.
- Document migration procedures.
- Verify rollback compatibility.
- Reconcile financial transactions after incidents.

Rolling back application code must not
silently reverse real customer payments
or confirmed business transactions.

## 21. Scaling Strategy

Initial architecture targets a single club.

Potential future scaling:

- Increase API service resources.
- Increase worker concurrency.
- Add worker instances.
- Optimize database indexes.
- Introduce appropriate caching.
- Use CDN media delivery.
- Scale database resources.
- Configure Socket.IO shared adapters
  when multiple API instances are required.

Scaling decisions must be based on
measured workloads.

## 22. Estimated Operating Costs

Initial planning estimates:

- Development: INR 0 to 1,000 per month.
- Production: INR 2,000 to 6,000 or more per month.

These are unverified budgeting estimates.

Actual costs depend on:

- Hosting plans.
- Database capacity.
- Redis capacity.
- Media storage and bandwidth.
- Email usage.
- WhatsApp messaging charges.
- Payment processing fees.
- Domain registration.
- Backup requirements.
- Taxes.

Obtain current provider pricing before
making purchasing decisions.

## 23. Production Launch Checklist

### Infrastructure

- [ ] Production hosting configured.
- [ ] Domain configured.
- [ ] HTTPS configured.
- [ ] MongoDB configured.
- [ ] Redis configured.
- [ ] Background worker configured.

### Security

- [ ] Production secrets configured.
- [ ] Administrator 2FA enabled.
- [ ] Rate limiting configured.
- [ ] CORS configured.
- [ ] CSRF protection configured.
- [ ] Security testing completed.
- [ ] Dependency security checks completed.

### Business

- [ ] Actual gaming prices configured.
- [ ] Membership plans configured.
- [ ] Cancellation policies configured.
- [ ] Refund policies configured.
- [ ] Tax requirements verified.
- [ ] Official club logo uploaded.
- [ ] Official email configured.

### Integrations

- [ ] Razorpay live integration verified.
- [ ] Email delivery verified.
- [ ] WhatsApp Business integration verified.
- [ ] Cloudinary integration verified.
- [ ] Webhook processing verified.

### Reliability

- [ ] Automated tests pass.
- [ ] Load testing completed.
- [ ] Backup automation configured.
- [ ] Backup restoration tested.
- [ ] Monitoring configured.
- [ ] Alerts configured.
- [ ] Rollback procedure verified.

### Final Approval

- [ ] Owner acceptance testing completed.
- [ ] Critical defects resolved.
- [ ] Production launch approved.

## 24. Current Deployment Status

- Local development tooling: Configured.
- GitHub repository: Synchronized.
- Docker environment: Verified.
- Local application infrastructure: Pending.
- CI/CD pipeline: Pending.
- Staging environment: Pending.
- Production environment: Pending.

The platform is not currently deployed
or ready for production use.
