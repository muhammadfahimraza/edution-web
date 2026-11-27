'use client';

import { useMemo, useState } from 'react';
import { DataTable } from '@/components/admin/DataTable';
import { SideDrawer } from '@/components/admin/SideDrawer';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import {
  useAdminUserSearchQuery,
  usePatchAdminStaffMutation,
} from '@/hooks/api/useAdminOps';
import { ApiError } from '@/lib/api/client';
import type { AdminUserDto } from '@/lib/api/admin-ops';

function roleLabel(role: AdminUserDto['role']) {
  return String(role).replace(/_/g, ' ');
}

function isStaffUser(user: AdminUserDto) {
  if (user.isStaff || user.staffId) return true;
  return ['teacher', 'principal', 'school_admin', 'field'].includes(user.role);
}

/**
 * F5 — Global user search + detail drawer
 */
export function AdminUserSearchScreen() {
  const { showToast } = useToast();
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const debounced = query.trim();

  const searchQuery = useAdminUserSearchQuery(debounced, true);
  const patchStaff = usePatchAdminStaffMutation();

  const results = searchQuery.data?.users ?? [];
  const selected = useMemo(
    () => (selectedId ? results.find(u => u.id === selectedId) : undefined),
    [results, selectedId],
  );

  const toggleSuspend = (user: AdminUserDto) => {
    const staffId = user.staffId ?? user.id;
    const nextActive = user.status !== 'active';
    patchStaff.mutate(
      { id: staffId, isActive: nextActive },
      {
        onSuccess: () => {
          showToast({
            title: nextActive ? 'User reactivated' : 'User suspended',
            body: user.name,
          });
        },
        onError: err => {
          showToast({
            title: 'Update failed',
            body: err instanceof ApiError ? err.message : 'Could not update user',
            variant: 'error',
          });
        },
      },
    );
  };

  return (
    <>
      <AdminPageHeader
        title="User search"
        subtitle="Search across all schools by name, email, phone, or ID"
      />

      <div className="mb-4 max-w-xl">
        <Input
          label="Search users"
          placeholder="Name, email, phone, user ID, school…"
          value={query}
          onChange={e => setQuery(e.target.value)}
          hint={
            searchQuery.isFetching
              ? 'Searching…'
              : `${results.length} result${results.length === 1 ? '' : 's'}`
          }
        />
      </div>

      {searchQuery.isError ? (
        <p className="text-sm text-[var(--color-error)]">Could not search users.</p>
      ) : (
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
          <DataTable
            data={results}
            keyExtractor={row => row.id}
            emptyMessage={
              searchQuery.isPending
                ? 'Searching…'
                : 'No users found. Try a different query.'
            }
            columns={[
              {
                key: 'name',
                header: 'Name',
                render: row => (
                  <button
                    type="button"
                    className="text-left font-medium text-[var(--color-primary)] hover:underline"
                    onClick={() => setSelectedId(row.id)}>
                    {row.name}
                  </button>
                ),
              },
              { key: 'email', header: 'Email', render: row => row.email },
              { key: 'phone', header: 'Phone', render: row => row.phone },
              {
                key: 'role',
                header: 'Role',
                render: row => <Badge label={roleLabel(row.role)} variant="primary" />,
              },
              {
                key: 'school',
                header: 'School',
                render: row => row.schoolName ?? '—',
              },
              {
                key: 'status',
                header: 'Status',
                render: row => (
                  <Badge
                    label={row.status}
                    variant={row.status === 'active' ? 'success' : 'error'}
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
        title={selected?.name ?? ''}
        subtitle={selected ? `User ${selected.id}` : undefined}
        footer={
          selected && isStaffUser(selected) ? (
            <div className="flex gap-2">
              <Button
                label={selected.status === 'active' ? 'Suspend user' : 'Reactivate'}
                variant="outline"
                size="sm"
                disabled={patchStaff.isPending}
                onClick={() => toggleSuspend(selected)}
              />
            </div>
          ) : undefined
        }>
        {selected ? (
          <dl className="flex flex-col gap-3 text-sm">
            <div>
              <dt className="text-[var(--color-text-secondary)]">Email</dt>
              <dd className="font-medium">{selected.email}</dd>
            </div>
            <div>
              <dt className="text-[var(--color-text-secondary)]">Phone</dt>
              <dd className="font-medium">{selected.phone}</dd>
            </div>
            <div>
              <dt className="text-[var(--color-text-secondary)]">Role</dt>
              <dd>
                <Badge label={roleLabel(selected.role)} variant="primary" />
              </dd>
            </div>
            <div>
              <dt className="text-[var(--color-text-secondary)]">School</dt>
              <dd className="font-medium">
                {selected.schoolName ?? 'Platform (no school)'}
                {selected.schoolSlug ? (
                  <span className="block text-xs text-[var(--color-text-secondary)]">
                    /s/{selected.schoolSlug}
                  </span>
                ) : null}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--color-text-secondary)]">Last active</dt>
              <dd className="font-medium">{selected.lastActive}</dd>
            </div>
            <div>
              <dt className="text-[var(--color-text-secondary)]">Status</dt>
              <dd>
                <Badge
                  label={selected.status}
                  variant={selected.status === 'active' ? 'success' : 'error'}
                />
              </dd>
            </div>
          </dl>
        ) : null}
      </SideDrawer>
    </>
  );
}
