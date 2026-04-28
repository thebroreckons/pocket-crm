# Pocket CRM

**Simple CRM for small businesses. No consultants. No complexity. Just results.**

## Why?

Salesforce is $300/user/month, takes 6 months to set up, and requires a consultant.  
HubSpot jumps from free to $800/month with no warning.  

Pocket CRM fixes what users hate: complexity, hidden costs, and terrible UX.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 14 (App Router), React 18, Tailwind CSS, Radix UI, Lucide Icons |
| **Backend** | Next.js API Routes, Prisma ORM |
| **Auth** | NextAuth.js v5 (Credentials + Google OAuth) |
| **AI** | OpenAI GPT-4o-mini (smart segmentation, insights) |
| **Payments** | Stripe Subscriptions ($29/$49/$99 tiers) |
| **Email** | Resend (transactional) |
| **Database** | SQLite (dev), PostgreSQL (prod) |
| **Testing** | Vitest |
| **CI/CD** | GitHub Actions |

## Quick Start

```bash
# Install
npm install

# Set up environment
cp .env.example .env
npx prisma generate
npx prisma db push

# Run dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Architecture

[View architecture diagram →](./docs/architecture.html)

## Features

- 🏠 **Landing page** — hero, features, pricing, comparison table
- 🔐 **Auth** — signup, login, Google OAuth, JWT sessions
- 📊 **Dashboard** — stats, recent contacts, active deals
- 📇 **Contacts** — full CRUD, search, import-ready
- 💼 **Deals** — pipeline stages, value tracking, probability scoring
- 📋 **Pipeline** — Kanban board view by stage
- 🤖 **AI Insights** — smart segmentation, lead scoring
- 💳 **Stripe** — subscription checkout, webhook handling
- ⚙️ **Settings** — profile, subscription management

## Testing

```bash
npx vitest run
```

## Production

```bash
npm run build
npm start
```

Or deploy to Vercel with one click. Docker support included.

## License

MIT
