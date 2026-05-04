# Deferred backend modules (post-slice-2)

Slice 2 ("Engagement") landed `chat`, `notifications`, and `reports`. The list
below tracks what's still scoped in the spec and **deliberately not
implemented yet**. Each will become its own NestJS module under `src/`.

| Module          | Spec section                       | Notes |
|-----------------|------------------------------------|-------|
| `chat-ws`       | "תקשורת" — realtime push           | A WebSocket gateway on top of the existing REST `chat` module so messages stream instead of polling. |
| `ecosystem`     | "EcoSystem" radar + search         | `POST /ecosystem/search` with weighted match (tags 40%, location 30%, social 30%). |
| `campaigns`     | "מבצעים" — Campaign Builder        | Tier-targeted campaigns, draft/activate, multipliers. |
| `brand`         | "Brand Builder"                    | Per-business theme + banner, CDN cache invalidation on PATCH. |
| `analytics`     | Dashboards / KPIs                  | Weekly aggregations, leaderboards, line charts. |
| `social-score`  | "Social Score" / dynamic ranking   | Recompute on event triggers, affects ecosystem ranking. |
| `points-rules`  | "חוקי צבירת נקודות"                 | Trigger/threshold rules, expirations, visual indicators — extends `points`. |
| `2fa`           | "אבטחה — אימות דו-שלבי"             | TOTP setup + verify. |
| `sso`           | Apple / Google                     | Currently `501` stubs in `auth.controller.ts`. |
| `email-out`     | Manager alerts on HIGH reports     | `reports` currently logs the alert; production should email a manager. |
| `push-out`      | Real push delivery                 | `push-tokens` registers tokens but no provider (APNs/FCM) is wired. |
