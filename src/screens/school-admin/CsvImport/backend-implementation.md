# Backend implementation — G7 CSV import wizard

## Overview
Upload → map → preview → confirm at `/s/{slug}/admin/import`.

## API endpoints
| Method | Path | Notes |
|--------|------|-------|
| POST | `/schools/{slug}/import/students` | Body: `{ rows: Record<string,string>[], filename? }`. Expected mapped keys: `student_id`, `full_name`, `grade`, `section`, `parent_phone`, `date_of_birth` |
| GET | `/schools/{slug}/import/jobs` | Optional job history |

Import response `job` includes `successCount`, `warningCount`, `errorCount`. Phone/parent issues can create parent-phone exceptions; hard failures land in import errors.

## Auth
School admin (or platform) for the school slug.

## Client
`importStudents` via `useImportStudentsMutation`; template CSV downloaded client-side.
