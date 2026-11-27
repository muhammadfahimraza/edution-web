'use client';

import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { DataTable } from '@/components/admin/DataTable';
import { SideDrawer } from '@/components/admin/SideDrawer';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import {
  listAdminTeachers,
  patchAdminStaffUser,
  type AdminTeacherDto,
} from '@/lib/api/admin-ops';

const KEY = ['admin', 'teachers'] as const;

/** F8 — Platform teacher directory (live): every teacher across all schools. */
export function AdminVettedTeachersScreen() {
  const { showToast } = useToast();
  const qc = useQueryClient();
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const teachersQuery = useQuery({ queryKey: KEY, queryFn: listAdminTeachers });
  const teachers = teachersQuery.data?.teachers ?? [];

  const toggle = useMutation({
    mutationFn: (t: AdminTeacherDto) => patchAdminStaffUser(t.id, { isActive: !t.isActive }),
    onSuccess: (_res, t) => {
      qc.invalidateQueries({ queryKey: KEY });
      showToast({
        title: t.isActive ? `${t.name} deactivated` : `${t.name} reactivated`,
        variant: 'success',
      });
    },
    onError: () => showToast({ title: 'Could not update teacher', variant: 'error' }),
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return teachers;
    return teachers.filter(
      t =>
        t.name.toLowerCase().includes(q) ||
        t.email.toLowerCase().includes(q) ||
        t.schoolName.toLowerCase().includes(q) ||
        t.subjects.some(s => s.toLowerCase().includes(q)),
    );
  }, [query, teachers]);

  const selected = selectedId ? teachers.find(t => t.id === selectedId) : undefined;

  return (
    <>
      <AdminPageHeader
        title="Teachers"
        subtitle={`Educators across all schools${teachers.length ? ` · ${teachers.length} total` : ''}`}
      />

      <div className="mb-4 max-w-md">
        <Input
          label="Search"
          placeholder="Name, email, school, subject…"
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
      </div>

      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
        <DataTable
          data={filtered}
          keyExtractor={row => row.id}
          emptyMessage={teachersQuery.isLoading ? 'Loading teachers…' : 'No teachers match.'}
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
            { key: 'school', header: 'School', render: row => row.schoolName },
            {
              key: 'subjects',
              header: 'Subjects',
              render: row => (row.subjects.length ? row.subjects.join(', ') : '—'),
            },
            { key: 'classes', header: 'Classes', render: row => row.classes.length },
            {
              key: 'status',
              header: 'Status',
              render: row => (
                <Badge
                  label={row.isActive ? 'Active' : 'Inactive'}
                  variant={row.isActive ? 'success' : 'warning'}
                />
              ),
            },
            {
              key: 'actions',
              header: '',
              render: row => (
                <button
                  type="button"
                  disabled={toggle.isPending}
                  className="text-sm font-medium text-[var(--color-primary)] hover:underline disabled:opacity-50"
                  onClick={() => toggle.mutate(row)}>
                  {row.isActive ? 'Deactivate' : 'Reactivate'}
                </button>
              ),
            },
          ]}
        />
      </div>

      <SideDrawer
        open={!!selected}
        onClose={() => setSelectedId(null)}
        title={selected?.name ?? ''}
        subtitle="Teacher profile"
        footer={
          selected ? (
            <Button
              label={selected.isActive ? 'Deactivate account' : 'Reactivate account'}
              variant="outline"
              fullWidth
              onClick={() => toggle.mutate(selected)}
            />
          ) : undefined
        }>
        {selected ? (
          <div className="flex flex-col gap-4 text-sm">
            <p className="text-[var(--color-text-secondary)]">{selected.email}</p>
            <div className="flex flex-wrap gap-1">
              {selected.subjects.length ? (
                selected.subjects.map(s => <Badge key={s} label={s} variant="neutral" />)
              ) : (
                <span className="text-[var(--color-text-secondary)]">No subjects listed</span>
              )}
            </div>
            <dl className="grid grid-cols-2 gap-3">
              <div>
                <dt className="text-[var(--color-text-secondary)]">School</dt>
                <dd className="font-semibold">{selected.schoolName}</dd>
              </div>
              <div>
                <dt className="text-[var(--color-text-secondary)]">Classes</dt>
                <dd className="font-semibold">
                  {selected.classes.length ? selected.classes.join(', ') : 'None assigned'}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--color-text-secondary)]">Joined</dt>
                <dd className="font-semibold">
                  {new Date(selected.joinedAt).toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--color-text-secondary)]">Status</dt>
                <dd>
                  <Badge
                    label={selected.isActive ? 'Active' : 'Inactive'}
                    variant={selected.isActive ? 'success' : 'warning'}
                  />
                </dd>
              </div>
            </dl>
          </div>
        ) : null}
      </SideDrawer>
    </>
  );
}
