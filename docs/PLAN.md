# Pocket CRM — Master Build Plan

## Target
Clone Salesforce/HubSpot's core value, fix all the user pain points, ship a beautiful simple CRM for real small businesses. $49/mo unlimited, no seat limits, no admin required. Modern UX, AI-native, plug-and-play integrations.

## Tech Stack
- **Frontend:** Next.js 14 App Router + Tailwind CSS + Radix UI + shadcn/ui
- **Backend:** Next.js API Routes + Prisma ORM
- **Database:** PostgreSQL (local dev) / Vercel Postgres (prod)
- **Auth:** NextAuth.js v5 (magic link + Google OAuth)
- **AI:** OpenAI API (gpt-4o-mini) for smart segmentation, email generation
- **Payments:** Stripe subscriptions ($29/$49/$99)
- **Email:** Resend for transactional + marketing
- **Deployment:** Docker + docker-compose for self-host; Vercel-ready

## Shared Contract (Types)
```typescript
// prisma/schema.prisma
model User { id, email, name, password_hash?, plan: Plan, stripeCustomerId?, createdAt, updatedAt }
model Contact { id, userId, email?, phone?, name, company?, tags[], customFields: JSON, source?, createdAt }
model Company { id, userId, name, domain?, contacts: Contact[], deals: Deal[], createdAt }
model Deal { id, userId, companyId?, contactId?, pipelineId, stageId, value, currency, probability, expectedClose?, notes?, createdAt }
model Pipeline { id, userId, name, stages: Stage[], isDefault }
model Stage { id, pipelineId, name, order, color }
model Activity { id, userId, contactId?, dealId?, type: EMAIL|CALL|NOTE|MEETING, content, createdAt }
model AIInsight { id, userId, type: SEGMENT|PREDICTION|SUGGESTION, data: JSON, createdAt }
model Subscription { id, userId, stripeSubscriptionId, plan, status, currentPeriodEnd }
```

## API Routes
- `POST /api/auth/*` — NextAuth
- `GET/POST /api/contacts` — CRUD contacts
- `GET/POST /api/companies` — CRUD companies
- `GET/POST/PATCH /api/deals` — Pipeline management
- `POST /api/ai/segment` — Smart contact segmentation
- `POST /api/ai/email` — AI email generation
- `POST /api/billing/checkout` — Stripe checkout
- `POST /api/billing/webhook` — Stripe webhook

## Tasks (6 Agents, Parallel)

### AGENT 1: Backend Core (DB + Auth + API)
- Files: prisma/schema.prisma, src/lib/prisma.ts, src/lib/auth.ts, src/app/api/auth/[...nextauth]/route.ts
- Files: src/app/api/contacts/route.ts, src/app/api/deals/route.ts, src/app/api/companies/route.ts
- Features: Prisma schema, NextAuth config, CRUD API routes
- Tests: tests/api/*.test.ts

### AGENT 2: Frontend (Landing + Dashboard + Components)
- Files: src/app/page.tsx (landing), src/app/layout.tsx, src/app/dashboard/page.tsx
- Files: src/components/ui/* (button, card, input, modal, table, etc.)
- Files: tailwind.config.ts, globals.css
- Features: Beautiful landing page with pricing, dashboard with pipelines, contact list
- Tests: tests/e2e/*.cy.ts

### AGENT 3: Stripe Billing
- Files: src/lib/stripe.ts, src/app/api/billing/checkout/route.ts, src/app/api/billing/webhook/route.ts
- Features: Subscription tiers ($29/$49/$99), checkout flow, webhook handler, plan management
- Tests: tests/api/billing.test.ts

### AGENT 4: AI Features
- Files: src/lib/openai.ts, src/app/api/ai/segment/route.ts, src/app/api/ai/email/route.ts
- Features: Smart contact segmentation, AI email generation, lead scoring
- Tests: tests/api/ai.test.ts

### AGENT 5: Infrastructure (Docker + Env + Config)
- Files: Dockerfile, docker-compose.yml, .env.example, package.json, tsconfig.json, next.config.js
- Files: postcss.config.js, components.json (shadcn)
- Features: Docker dev/prod, env template, all config files

### AGENT 6: Testing Suite
- Files: tests/setup.ts, tests/api/*, tests/models/*, vitest.config.ts
- Features: Comprehensive test suite, fixtures, E2E specs
