# Backend implementation — G6 Student roster

## Overview
Searchable, paginated student table at `/s/{slug}/admin/students`.

## API endpoints
| Method | Path | Notes |
|--------|------|-------|
| GET | `/schools/{slug}/students` | Query: `q?`, `classSection?`, `status?`, `page?`, `pageSize?` (default 25). Response includes `parentPhoneDisplay`, `total`, `page`, `pageSize` |
| POST | `/schools/{slug}/students` | Body: `{ studentCode, displayName, grade, section, parentPhone, dateOfBirth?, status? }` |
| PATCH | `/schools/{slug}/students/{studentId}` | Body: `{ displayName?, grade?, section?, parentPhone?, dateOfBirth?, status? }` |

Search (`q`) matches name, student code, and parent phone digits.

## Auth
School admin (or platform) for the school slug.

## Client
`listStudents` / `createStudent` / `updateStudent` in `roster.ts`; UI page size 25 with status chips.
