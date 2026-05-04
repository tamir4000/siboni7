# Deferred backend modules (post-MVP)

These domains are scoped in the spec but **deliberately not implemented** in
the MVP slice. Each will become its own NestJS module under `src/`. Listed here
so the slice forward stays visible.

| Module          | Spec section                       | Notes |
|-----------------|------------------------------------|-------|
| `chat`          | "תקשורת" — direct chat             | WebSocket gateway + REST fallback. Bubble UI, file uploads, benefit cards in-thread. |
| `notifications` | "תקשורת" — feed + push             | News feed (HB/badge/points/level), push token registration, mark-read. |
| `ecosystem`     | "EcoSystem" radar + search         | `POST /ecosystem/search` with weighted match (tags 40%, location 30%, social 30%). |
| `campaigns`     | "מבצעים" — Campaign Builder        | Tier-targeted campaigns, draft/activate, multipliers. |
| `brand`         | "Brand Builder"                    | Per-business theme + banner, CDN cache invalidation on PATCH. |
| `analytics`     | Dashboards / KPIs                  | Weekly aggregations, leaderboards, line charts. |
| `social-score`  | "Social Score" / dynamic ranking   | Recompute on event triggers, affects ecosystem ranking. |
| `points-rules`  | "חוקי צבירת נקודות"                 | Trigger/threshold rules, expirations, visual indicators. |
| `reports`       | "דיווח על לקוח" (negative report)  | Severity tiers, manager email on high. |
| `2fa`           | "אבטחה — אימות דו-שלבי"             | TOTP setup + verify. |
| `sso`           | Apple / Google                     | Currently `501` stubs in `auth.controller.ts`. |
