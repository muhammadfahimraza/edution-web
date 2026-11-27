'use client';

import { useMemo } from 'react';
import { DataTable } from '@/components/admin/DataTable';
import { EmptyState } from '@/components/admin/EmptyState';
import { ErrorState } from '@/components/admin/ErrorState';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { useImportErrorsQuery } from '@/hooks/api/useRoster';
import { ApiError } from '@/lib/api/client';
import { LoadingBlock } from '@/components/ui/Skeleton';

export type SchoolAdminImportErrorsScreenProps = {
  slug: string;
};

/** G8 — Import errors report */
export function SchoolAdminImportErrorsScreen({
  slug,
}: SchoolAdminImportErrorsScreenProps) {
  const errorsQuery = useImportErrorsQuery(slug);

  const rows = useMemo(
    () =>
      (errorsQuery.data?.errors ?? []).map(e => ({
        id: e.id,
        importBatch: e.importBatch,
        rowNumber: e.rowNumber,
        field: e.field,
        value: e.value,
        error: e.message,
      })),
    [errorsQuery.data?.errors],
  );

  return (
    <>
      <AdminPageHeader
        title="Import errors"
        subtitle="Failed rows from recent CSV imports"
      />

      {errorsQuery.isLoading ? (
        <LoadingBlock />
      ) : errorsQuery.isError ? (
        <ErrorState
          title="Could not load import errors"
          description={
            errorsQuery.error instanceof ApiError
              ? errorsQuery.error.message
              : 'Please try again.'
          }
          onRetry={() => {
            void errorsQuery.refetch();
          }}
        />
      ) : rows.length === 0 ? (
        <EmptyState
          title="No import errors"
          description="Failed CSV rows will appear here after an import."
        />
      ) : (
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
          <DataTable
            data={rows}
            keyExtractor={row => row.id}
            emptyMessage="No import errors."
            columns={[
              { key: 'batch', header: 'Import', render: row => row.importBatch },
              { key: 'row', header: 'Row #', render: row => row.rowNumber },
              {
                key: 'field',
                header: 'Field',
                render: row => <Badge label={row.field} variant="neutral" />,
              },
              { key: 'value', header: 'Value', render: row => row.value || '—' },
              {
                key: 'error',
                header: 'Error',
                render: row => (
                  <span className="text-[var(--color-error)]">{row.error}</span>
                ),
              },
            ]}
          />
        </div>
      )}
    </>
  );
}
