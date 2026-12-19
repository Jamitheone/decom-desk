# Decom Desk mobile API (read only)

Source of truth: `server/lib/core.js`. JSON in, JSON out. No write endpoint exists (notes, stage moves, jobs are not served).
Base URL comes from `EXPO_PUBLIC_API_BASE` in the app (unset = mock data, no network).

## Auth
- Invite code (issued by us, one time, with an expiry) is traded at `POST /api/session` for a signed token (HMAC-SHA256, 30 day TTL).
- Every other call sends `Authorization: Bearer <token>`. The token carries the company. The company key lives only in server env, never in the app.
- `?company=<id>` is optional; if present and different from the token's company the call is refused.

## Endpoints
| Method and path | Request | 200 response |
|---|---|---|
| `POST /api/session` | body `{ "code": "<invite>" }` | `{ "token": "<token>" }` |
| `GET /api/today` | bearer | `{ "openPipeline": n, "newSince": n, "followUpsDue": n }` (open only; newSince = added in last 24h; followUpsDue = open, quiet over 7 days) |
| `GET /api/prospects` | bearer | `{ "prospects": [Prospect] }` |
| `GET /api/prospect?id=<id>` | bearer | `Prospect` |

Prospect: `id, company, contact, role, phone, email, stage (new|contacted|walkthrough|quoted|won|lost), status, source, trigger, metro, checkedAtMs, addedMs, lastTouchMs, notes[]`.

## Errors (all `{ "error": "<code>" }`)
| Status | code | When |
|---|---|---|
| 401 | `bad_code` | invite code unknown |
| 401 | `expired_code` | invite past its expiry |
| 401 | `used_code` | invite already claimed |
| 401 | `bad_token` | missing, forged or expired token |
| 403 | `wrong_company` | `?company` differs from the token's company |
| 404 | `not_found` | prospect id not in the caller's company |
| 405 | `read_only` | non-POST on `/api/session` |

## Env (server only)
`DECOMDESK_SECRET`, `DECOMDESK_COMPANIES` (`{id:{token,locationId}}`), `DECOMDESK_INVITES` (`{code:{company,expiresAt}}`).
