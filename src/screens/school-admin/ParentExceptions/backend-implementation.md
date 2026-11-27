# Backend implementation — G9 Parent-phone exceptions

## Overview
Resolve parent phone linkage issues at `/s/{slug}/admin/parent-exceptions`.

## API endpoints
| Method | Path | Notes |
|--------|------|-------|
| GET | `/schools/{slug}/parent-exceptions` | Query: `status?=pending\|resolved`. Default UI filter: pending |
| POST | `/schools/{slug}/parent-exceptions/{exceptionId}/resolve` | Body: `{ phone }` — normalizes phone, links parent, marks resolved |

## Auth
School admin (or platform) for the school slug.

## Client
`listParentExceptions` / `resolveParentException` in `roster.ts`; phones formatted with `formatPhoneDisplay`.
