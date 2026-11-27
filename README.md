# GoodShotClub

A full-stack club management and online booking platform designed for GoodShotClub, a snooker, pool and PS5 gaming club in Jamshedpur, India.

## Project Overview

GoodShotClub aims to digitize club operations, improve customer experience, automate administrative workflows and provide a centralized platform for managing bookings, memberships, tournaments, payments and business analytics.

## Project Status

Under active development — Phase 1: Project Foundation.

## Planned Features

### Public Website

- Online table and gaming station booking
- Real-time resource availability
- Guest booking without mandatory registration
- Membership applications and public member profiles
- Tournament registration and live results
- Product showcase and inquiries
- Club gallery and customer reviews
- Online payments

### Admin Dashboard

- Booking and reservation management
- Walk-in session management
- Resource and pricing management
- Membership management
- Tournament management
- Payment and refund management
- Invoice and receipt generation
- Revenue and expense tracking
- Customer relationship management
- Email and WhatsApp broadcasts
- Maintenance management
- Business analytics and reporting
- Website content management

## Planned Technology Stack

| Layer                   | Technologies                          |
| ----------------------- | ------------------------------------- |
| Frontend                | React, TypeScript, Vite, Tailwind CSS |
| Backend                 | Node.js, Express, TypeScript          |
| Database                | MongoDB, Mongoose                     |
| Cache and Queue         | Redis, BullMQ                         |
| Real-time Communication | Socket.IO                             |
| Authentication          | JWT, Two-Factor Authentication        |
| Payments                | Razorpay                              |
| Media Storage           | Cloudinary                            |
| Notifications           | Email, WhatsApp Business API          |
| Testing                 | Vitest, Supertest, Playwright         |
| Infrastructure          | Docker, Nginx                         |
| CI/CD                   | GitHub Actions                        |
| Monorepo                | pnpm Workspaces, Turborepo            |
| Code Quality            | ESLint, Prettier                      |

## System Architecture

The project follows a modular monolith architecture with separate public and administrative frontend applications, a centralized backend API and a dedicated background worker.

## Repository Structure

```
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
├── package.json
├── pnpm-workspace.yaml
├── pnpm-lock.yaml
├── turbo.json
└── tsconfig.base.json
```

## Prerequisites

- Node.js 24.x
- pnpm 10.10.0
- Git
- Docker Desktop
- Docker Compose

## Getting Started

Install project dependencies:

```bash
pnpm install --frozen-lockfile
```

Create a local environment configuration using `.env.example` as a template.

Application-specific setup instructions will be added as development progresses.

## Workspace Commands

| Command             | Description                     |
| ------------------- | ------------------------------- |
| `pnpm dev`          | Start development applications  |
| `pnpm build`        | Build workspace applications    |
| `pnpm lint`         | Run linting checks              |
| `pnpm typecheck`    | Run TypeScript checks           |
| `pnpm test`         | Execute automated tests         |
| `pnpm format`       | Format project files            |
| `pnpm format:check` | Verify code formatting          |
| `pnpm clean`        | Execute workspace cleanup tasks |

Application-level commands will become operational as their respective workspace packages are initialized.

## Documentation

- [Product Requirements](docs/PRD.md)
- [System Architecture](docs/ARCHITECTURE.md)
- [Database Design](docs/DATABASE.md)
- [API Specifications](docs/API.md)
- [Events and Background Jobs](docs/EVENTS.md)
- [Development Roadmap](docs/DEVELOPMENT.md)
- [Testing Strategy](docs/TESTING.md)
- [Deployment Strategy](docs/DEPLOYMENT.md)

## Development Roadmap

- [ ] Phase 1 — Project Foundation
- [ ] Phase 2 — Core Booking and CRM
- [ ] Phase 3 — Public Website
- [ ] Phase 4 — Payments and Billing
- [ ] Phase 5 — Membership Management
- [ ] Phase 6 — Tournament Management
- [ ] Phase 7 — Advanced Club Management
- [ ] Phase 8 — Production Readiness

## Security

- Environment-based secret management
- Server-side input validation
- Secure authentication and authorization
- Payment verification
- Rate limiting
- Dependency security auditing
- Customer data protection
- Audit logging

These security controls will be implemented and verified throughout development.

## Developer

Avinash Pradhan — Full Stack Developer

## License

Proprietary software. All rights reserved.
