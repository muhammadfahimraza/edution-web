# Backend implementation — G5 Teachers & assignments

## Overview
Teacher roster and class assignments at `/s/{slug}/admin/teachers`.

## API endpoints
| Method | Path | Notes |
|--------|------|-------|
| GET | `/schools/{slug}/teachers` | Query: `q?`. Returns subjects, classes, `classSectionIds`, status |
| POST | `/schools/{slug}/teachers/invite` | Body: `{ email, displayName, subjects?, classSectionIds? }` → `{ teacher, temporaryPassword }` + email |
| POST | `/schools/{slug}/teachers/{teacherId}/reinvite` | Regenerates password, resends email → `{ teacher, temporaryPassword }` |
| PATCH | `/schools/{slug}/teachers/{teacherId}` | Body: `{ displayName?, subjects?, classSectionIds?, isActive? }` |

## Auth
School admin (or platform) for the school slug.

## Client
`inviteTeacher` / `reinviteTeacher` / `updateTeacher` in `roster.ts`; credentials shown in UI after invite/reinvite.
