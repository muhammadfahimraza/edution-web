'use client';

import { useMemo, useState } from 'react';
import { DataTable } from '@/components/admin/DataTable';
import { EmptyState } from '@/components/admin/EmptyState';
import { ErrorState } from '@/components/admin/ErrorState';
import { SideDrawer } from '@/components/admin/SideDrawer';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import {
  useParentExceptionsQuery,
  useResolveParentExceptionMutation,
} from '@/hooks/api/useRoster';
import { ApiError } from '@/lib/api/client';
import { formatPhoneDisplay } from '@/lib/phone';
import { LoadingBlock } from '@/components/ui/Skeleton';

function reasonLabel(reason: string) {
  if (reason === 'invalid_format') return 'Invalid format';
  if (reason === 'duplicate') return 'Duplicate phone';
  return 'Not found';
}

export type SchoolAdminParentExceptionsScreenProps = {
  slug: string;
};

/** G9 — Parent-phone exceptions */
export function SchoolAdminParentExceptionsScreen({
  slug,
}: SchoolAdminParentExceptionsScreenProps) {
  const { showToast } = useToast();
  const [showResolved, setShowResolved] = useState(false);
  const statusFilter = showResolved ? undefined : ('pending' as const);

  const exceptionsQuery = useParentExceptionsQuery(slug, {
    status: statusFilter,
  });
  const resolveMutation = useResolveParentExceptionMutation(slug);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [correctedPhone, setCorrectedPhone] = useState('');

  const rows = useMemo(
    () =>
      (exceptionsQuery.data?.exceptions ?? []).map(e => ({
        id: e.id,
        studentName: e.studentName,
        studentId: e.studentCode,
        classSection: e.classSectionLabel ?? '',
        attemptedPhone: e.attemptedPhone,
        reason: e.reason,
        status: e.status,
      })),
    [exceptionsQuery.data?.exceptions],
  );

  const selected = rows.find(r => r.id === selectedId);

  const resolve = async () => {
    if (!selected || !correctedPhone.trim()) return;
    try {
      await resolveMutation.mutateAsync({
        exceptionId: selected.id,
        phone: correctedPhone.trim(),
      });
      showToast({
        title: 'Exception resolved',
        body: selected.studentName,
      });
      setSelectedId(null);
      setCorrectedPhone('');
    } catch (error) {
      showToast({
        title: 'Could not resolve',
        body: error instanceof ApiError ? error.message : 'Please try again',
        variant: 'error',
      });
    }
  };

  return (
    <>
      <AdminPageHeader
        title="Parent-phone exceptions"
        subtitle="Students whose parent phone could not be linked automatically"
      />

      <div className="mb-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setShowResolved(false)}
          className={
            !showResolved
              ? 'rounded-full bg-[var(--color-primary)] px-3 py-1.5 text-xs font-semibold text-white'
              : 'rounded-full border border-[var(--color-border)] bg-white px-3 py-1.5 text-xs font-medium text-[var(--color-text-secondary)]'
          }>
          Pending
        </button>
        <button
          type="button"
          onClick={() => setShowResolved(true)}
          className={
            showResolved
              ? 'rounded-full bg-[var(--color-primary)] px-3 py-1.5 text-xs font-semibold text-white'
              : 'rounded-full border border-[var(--color-border)] bg-white px-3 py-1.5 text-xs font-medium text-[var(--color-text-secondary)]'
          }>
          Include resolved
        </button>
      </div>

      {exceptionsQuery.isLoading ? (
        <LoadingBlock />
      ) : exceptionsQuery.isError ? (
        <ErrorState
          title="Could not load exceptions"
          description={
            exceptionsQuery.error instanceof ApiError
              ? exceptionsQuery.error.message
              : 'Please try again.'
          }
          onRetry={() => {
            void exceptionsQuery.refetch();
          }}
        />
      ) : rows.length === 0 ? (
        <EmptyState
          title={showResolved ? 'No exceptions' : 'No pending exceptions'}
          description={
            showResolved
              ? 'Parent-phone issues from imports will appear here.'
              : 'Toggle “Include resolved” to see previously fixed phones.'
          }
        />
      ) : (
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
          <DataTable
            data={rows}
            keyExtractor={row => row.id}
            emptyMessage="No exceptions."
            columns={[
              {
                key: 'student',
                header: 'Student',
                render: row => (
                  <button
                    type="button"
                    className="text-left font-medium text-[var(--color-primary)] hover:underline"
                    onClick={() => {
                      setSelectedId(row.id);
                      setCorrectedPhone(row.attemptedPhone);
                    }}>
                    {row.studentName}
                  </button>
                ),
              },
              { key: 'id', header: 'Student ID', render: row => row.studentId },
              {
                key: 'class',
                header: 'Class',
                render: row => row.classSection || '—',
              },
              {
                key: 'phone',
                header: 'Attempted phone',
                render: row => formatPhoneDisplay(row.attemptedPhone),
              },
              {
                key: 'reason',
                header: 'Reason',
                render: row => reasonLabel(row.reason),
              },
              {
                key: 'status',
                header: 'Status',
                render: row => (
                  <Badge
                    label={row.status}
                    variant={row.status === 'pending' ? 'warning' : 'success'}
                  />
                ),
              },
            ]}
          />
        </div>
      )}

      <SideDrawer
        open={!!selected}
        onClose={() => setSelectedId(null)}
        title="Resolve exception"
        subtitle={selected?.studentName}
        footer={
          selected?.status === 'pending' ? (
            <Button
              label="Save & resolve"
              fullWidth
              loading={resolveMutation.isPending}
              onClick={() => {
                void resolve();
              }}
              disabled={!correctedPhone.trim()}
            />
          ) : undefined
        }>
        {selected ? (
          <div className="flex flex-col gap-4 text-sm">
            <p className="text-[var(--color-text-secondary)]">
              Issue: {reasonLabel(selected.reason)}
            </p>
            <p className="text-[var(--color-text-secondary)]">
              Attempted:{' '}
              <span className="font-medium text-[var(--color-text)]">
                {formatPhoneDisplay(selected.attemptedPhone)}
              </span>
            </p>
            <Input
              label="Corrected parent phone"
              value={correctedPhone}
              onChange={e => setCorrectedPhone(e.target.value)}
              placeholder="+92 300 1234567"
            />
          </div>
        ) : null}
      </SideDrawer>
    </>
  );
}
