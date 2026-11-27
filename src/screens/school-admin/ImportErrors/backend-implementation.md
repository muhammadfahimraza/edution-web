# Backend implementation — G8 Import errors

## Overview
Failed CSV rows at `/s/{slug}/admin/import-errors`.

## API endpoints
| Method | Path | Notes |
|--------|------|-------|
| GET | `/schools/{slug}/import/errors` | Query: `jobId?`. Returns `{ errors: [{ id, jobId, importBatch, filename, rowNumber, field, value, message, createdAt }] }` |

## Auth
School admin (or platform) for the school slug.

## Client
`listImportErrors` / `useImportErrorsQuery` in `roster.ts` / `useRoster.ts`.
