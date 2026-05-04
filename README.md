# siboni7

ShaysiBoni7 — a Hebrew B2B2C "Community-Commerce" loyalty platform.
This repository contains the **MVP slice** of a larger spec: business owners
publish a join QR, customers scan to join, owners award points, customers see
their points and tier (8-level gamified ladder).

> Original product framing (HE):
> מסחר קהילתי שמשנה את הדרך שבה עסקים ולקוחות מתקשרים. השילוב בין ניהול
> נקודות חכם, דירוג חברתי ורשת קשרים עסקית בתוך המועדון מייצר מודל שאין
> כיום בשוק.

## Stack

- **Backend** — NestJS · Prisma · Postgres · JWT (access + refresh) · Zod
- **Mobile** — React Native (Expo Router) · Hebrew-first with RTL forced on
  first launch · `react-native-qrcode-svg` (business) · `expo-camera` (customer)
- **Tooling** — pnpm workspaces · Turborepo · TypeScript · ESLint · Jest

## Layout

```
apps/
  api/        NestJS REST API + Prisma schema
  customer/   Expo app — End Customer
  business/   Expo app — Business Owner
packages/
  contracts/  Zod DTOs + tier table (shared TS)
  ui/         RTL-aware shared RN components (Button, Card, TierBadge, Screen)
  config/     Shared tsconfig / ESLint / Jest presets
```

## Local quick-start

```bash
# 1. Install deps
pnpm install

# 2. Start Postgres
pnpm db:up

# 3. Apply migrations + generate Prisma client
cp apps/api/.env.example apps/api/.env
pnpm --filter api prisma migrate dev --name init
pnpm db:generate

# 4. Run the API
pnpm --filter api dev   # → http://localhost:3000/api

# 5. In separate terminals, run each Expo app
pnpm --filter customer dev
pnpm --filter business dev
```

## End-to-end smoke

```bash
pnpm db:up
pnpm --filter api prisma migrate deploy
pnpm --filter api test:e2e
```

The e2e covers: register owner → fetch QR → register customer → join →
award 150 points → dashboard reports `tier: 'silver'` → customer opens chat
thread → owner replies → owner sends a `BENEFIT` card → owner files a HIGH
severity report → notifications feed reflects every event and `read-all`
zeroes the unread count.

## What's intentionally **not** here yet

EcoSystem radar, realtime chat (WebSocket gateway on top of the REST chat
module), real push delivery (APNs/FCM), campaigns, brand builder, analytics
dashboards, social-score recomputation, manual-add member UI, points-rules
engine, member CSV/Excel export, 2FA, Apple/Google SSO, Premium upgrade,
history banner, manager email alerts on HIGH reports.
See `apps/api/src/_deferred/README.md` for the deferred backlog.
