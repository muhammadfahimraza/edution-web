'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { DataTable } from '@/components/admin/DataTable';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import {
  useAdminSchoolsQuery,
  useInviteSchoolContactMutation,
} from '@/hooks/api/useAdminSchools';
import { ApiError } from '@/lib/api/client';
import type { AdminSchoolRow } from '@/lib/api/admin-schools';

type SchoolStatusFilter = AdminSchoolRow['status'] | 'all';

function statusVariant(status: string) {
  switch (status) {
    case 'active':
      return 'success' as const;
    case 'trial':
      return 'accent' as const;
    case 'onboarding':
      return 'primary' as const;
    case 'suspended':
      return 'error' as const;
    default:
      return 'neutral' as const;
  }
}

/**
 * F2 — Schools list with search/filter and add school CTA
 */
export function AdminSchoolsListScreen() {
  const { showToast } = useToast();
  const schoolsQuery = useAdminSchoolsQuery();
  const inviteContact = useInviteSchoolContactMutation();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<SchoolStatusFilter>('all');
  const [invitingId, setInvitingId] = useState<string | null>(null);

  const schools = schoolsQuery.data?.schools ?? [];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return schools.filter(s => {
      if (statusFilter !== 'all' && s.status !== statusFilter) {
        return false;
      }
      if (!q) {
        return true;
      }
      return (
        s.name.toLowerCase().includes(q) ||
        s.slug.toLowerCase().includes(q) ||
        (s.country ?? '').toLowerCase().includes(q) ||
        (s.contactEmail ?? '').toLowerCase().includes(q)
      );
    });
  }, [query, statusFilter, schools]);

  const handleResendInvite = async (row: AdminSchoolRow) => {
    setInvitingId(row.id);
    try {
      const result = await inviteContact.mutateAsync(row.id);
      showToast({
        title: 'Invite resent',
        body: result.temporaryPassword
          ? `${result.emailed} · temp password ${result.temporaryPassword}`
          : `Sent to ${result.emailed}`,
      });
    } catch (error) {
      showToast({
        title: 'Invite failed',
        body: error instanceof ApiError ? error.message : 'Please try again',
        variant: 'error',
      });
    } finally {
      setInvitingId(null);
    }
  };

  return (
    <>
      <AdminPageHeader
        title="Schools"
        subtitle={
          schoolsQuery.isLoading
            ? 'Loading schools…'
            : `${schools.length} school${schools.length === 1 ? '' : 's'} on platform`
        }
        actions={
          <Link href="/admin/schools/new">
            <Button label="Add school" />
          </Link>
        }
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <Input
            label="Search"
            placeholder="Name, slug, email, or country…"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {(['all', 'active', 'trial', 'onboarding', 'suspended'] as const).map(s => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={
                statusFilter === s
                  ? 'rounded-full bg-[var(--color-primary)] px-3 py-1.5 text-xs font-semibold text-white'
                  : 'rounded-full border border-[var(--color-border)] bg-white px-3 py-1.5 text-xs font-medium text-[var(--color-text-secondary)] hover:border-[var(--color-primary)]'
              }>
              {s === 'all' ? 'All' : s}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
        <DataTable
          data={filtered}
          keyExtractor={row => row.id}
          emptyMessage={
            schoolsQuery.isError
              ? 'Could not load schools. Refresh and try again.'
              : schoolsQuery.isLoading
                ? 'Loading…'
                : 'No schools match your filters.'
          }
          columns={[
            {
              key: 'name',
              header: 'School',
              render: row => (
                <div>
                  <p className="font-medium text-[var(--color-text)]">{row.name}</p>
                  <p className="text-xs text-[var(--color-text-secondary)]">/{row.slug}</p>
                </div>
              ),
            },
            {
              key: 'rate',
              header: 'PKR / seat',
              render: row => row.pricePerSeatPkr.toLocaleString(),
            },
            {
              key: 'seats',
              header: 'Seats',
              render: row => (
                <span>
                  {row.studentCount.toLocaleString()} / {row.seatLimit.toLocaleString()}
                </span>
              ),
            },
            {
              key: 'billing',
              header: 'Billing',
              render: row => (
                <Badge
                  label={row.billingActive ? 'Active' : 'Inactive'}
                  variant={row.billingActive ? 'success' : 'neutral'}
                />
              ),
            },
            {
              key: 'status',
              header: 'Status',
              render: row => (
                <Badge label={row.status} variant={statusVariant(row.status)} />
              ),
            },
            {
              key: 'country',
              header: 'Country',
              render: row => row.country ?? '—',
            },
            {
              key: 'created',
              header: 'Created',
              render: row => (
                <span className="text-[var(--color-text-secondary)]">
                  {new Date(row.createdAt).toLocaleDateString()}
                </span>
              ),
            },
            {
              key: 'actions',
              header: '',
              className: 'text-right',
              render: row => (
                <div className="flex items-center justify-end gap-3">
                  <button
                    type="button"
                    className="text-sm font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] disabled:opacity-50"
                    disabled={invitingId === row.id || !row.contactEmail}
                    onClick={() => {
                      void handleResendInvite(row);
                    }}>
                    {invitingId === row.id ? 'Sending…' : 'Resend invite'}
                  </button>
                  <Link
                    href={`/s/${row.slug}/admin`}
                    className="text-sm font-medium text-[var(--color-primary)] hover:underline">
                    Open admin
                  </Link>
                </div>
              ),
            },
          ]}
        />
      </div>
    </>
  );
}
