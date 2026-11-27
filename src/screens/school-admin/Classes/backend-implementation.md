# Backend implementation — G4 Classes & sections

## Overview
Manage class sections and homerooms at `/s/{slug}/admin/classes`.

## API endpoints
| Method | Path | Notes |
|--------|------|-------|
| GET | `/schools/{slug}/classes` | Grades with sections, student counts, homeroom teacher |
| POST | `/schools/{slug}/classes` | Body: `{ grade, section, homeroomStaffUserId? }` |
| PATCH | `/schools/{slug}/classes/{sectionId}` | Body: `{ grade?, section?, homeroomStaffUserId? }` |
| DELETE | `/schools/{slug}/classes/{sectionId}` | Blocked with 409 if section has students |

## Auth
School admin (or platform) for the school slug.

## Client
`src/lib/api/roster.ts` · `useClassesQuery` / create / update / delete mutations in `useRoster.ts`.
