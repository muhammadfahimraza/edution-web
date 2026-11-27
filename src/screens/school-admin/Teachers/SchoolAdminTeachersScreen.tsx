'use client';

import { useMemo, useState } from 'react';
import { ConfirmDialog } from '@/components/admin/ConfirmDialog';
import { CredentialsModal } from '@/components/admin/CredentialsModal';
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
  useClassesQuery,
  useInviteTeacherMutation,
  useReinviteTeacherMutation,
  useTeachersQuery,
  useUpdateTeacherMutation,
} from '@/hooks/api/useRoster';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { ApiError } from '@/lib/api/client';
import type { TeacherDto } from '@/lib/api/roster';
import { LoadingBlock } from '@/components/ui/Skeleton';

export type SchoolAdminTeachersScreenProps = {
  slug: string;
};

/** G5 — Teachers & assignments */
export function SchoolAdminTeachersScreen({ slug }: SchoolAdminTeachersScreenProps) {
  const { showToast } = useToast();
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query, 300);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [subjectsRaw, setSubjectsRaw] = useState('');
  const [inviteSectionIds, setInviteSectionIds] = useState<string[]>([]);

  const [editTeacher, setEditTeacher] = useState<TeacherDto | null>(null);
  const [editName, setEditName] = useState('');
  const [editSubjectsRaw, setEditSubjectsRaw] = useState('');
  const [editSectionIds, setEditSectionIds] = useState<string[]>([]);
  const [editActive, setEditActive] = useState(true);

  const [deactivateTarget, setDeactivateTarget] = useState<TeacherDto | null>(
    null,
  );
  const [credentials, setCredentials] = useState<{
    email: string;
    temporaryPassword: string;
    title: string;
  } | null>(null);

  const teachersQuery = useTeachersQuery(slug, {
    q: debouncedQuery.trim() || undefined,
  });
  const classesQuery = useClassesQuery(slug);
  const inviteTeacher = useInviteTeacherMutation(slug);
  const reinviteTeacher = useReinviteTeacherMutation(slug);
  const updateTeacher = useUpdateTeacherMutation(slug);

  const teachers = teachersQuery.data?.teachers ?? [];

  const classSections = useMemo(
    () =>
      (classesQuery.data?.grades ?? []).flatMap(g =>
        g.sections.map(s => ({ id: s.id, label: s.name })),
      ),
    [classesQuery.data?.grades],
  );

  const openInvite = () => {
    setEmail('');
    setDisplayName('');
    setSubjectsRaw('');
    setInviteSectionIds([]);
    setInviteOpen(true);
  };

  const openEdit = (teacher: TeacherDto) => {
    setEditTeacher(teacher);
    setEditName(teacher.name);
    setEditSubjectsRaw(teacher.subjects.join(', '));
    setEditSectionIds(teacher.classSectionIds ?? []);
    setEditActive(teacher.isActive);
  };

  const toggleSection = (
    ids: string[],
    setIds: (next: string[]) => void,
    sectionId: string,
  ) => {
    setIds(
      ids.includes(sectionId)
        ? ids.filter(id => id !== sectionId)
        : [...ids, sectionId],
    );
  };

  const sectionCheckboxes = (
    selected: string[],
    setSelected: (next: string[]) => void,
  ) => (
    <fieldset className="flex flex-col gap-2">
      <legend className="text-sm font-medium">Classes</legend>
      {classSections.length === 0 ? (
        <p className="text-xs text-[var(--color-text-secondary)]">
          No classes yet. Create sections under Classes first.
        </p>
      ) : (
        <div className="max-h-40 space-y-1.5 overflow-y-auto rounded-lg border border-[var(--color-border)] p-2">
          {classSections.map(sec => (
            <label
              key={sec.id}
              className="flex items-center gap-2 text-sm text-[var(--color-text)]">
              <input
                type="checkbox"
                checked={selected.includes(sec.id)}
                onChange={() => toggleSection(selected, setSelected, sec.id)}
                className="size-4 rounded border-[var(--color-border)]"
              />
              {sec.label}
            </label>
          ))}
        </div>
      )}
    </fieldset>
  );

  const handleInvite = async () => {
    if (!email.trim() || !displayName.trim()) {
      showToast({
        title: 'Email and name required',
        variant: 'error',
      });
      return;
    }
    const subjects = subjectsRaw
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);

    try {
      const result = await inviteTeacher.mutateAsync({
        email: email.trim(),
        displayName: displayName.trim(),
        subjects: subjects.length > 0 ? subjects : undefined,
        classSectionIds:
          inviteSectionIds.length > 0 ? inviteSectionIds : undefined,
      });
      setInviteOpen(false);
      setCredentials({
        email: result.teacher.email,
        temporaryPassword: result.temporaryPassword,
        title: 'Teacher invited',
      });
    } catch (error) {
      showToast({
        title: 'Could not invite teacher',
        body: error instanceof ApiError ? error.message : 'Please try again',
        variant: 'error',
      });
    }
  };

  const handleReinvite = async (teacher: TeacherDto) => {
    try {
      const result = await reinviteTeacher.mutateAsync(teacher.id);
      setCredentials({
        email: result.teacher.email,
        temporaryPassword: result.temporaryPassword,
        title: 'Invite resent',
      });
    } catch (error) {
      showToast({
        title: 'Could not reinvite',
        body: error instanceof ApiError ? error.message : 'Please try again',
        variant: 'error',
      });
    }
  };

  const handleSaveEdit = async () => {
    if (!editTeacher) return;
    if (!editName.trim()) {
      showToast({ title: 'Name required', variant: 'error' });
      return;
    }
    const subjects = editSubjectsRaw
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);

    try {
      await updateTeacher.mutateAsync({
        teacherId: editTeacher.id,
        displayName: editName.trim(),
        subjects,
        classSectionIds: editSectionIds,
        isActive: editActive,
      });
      setEditTeacher(null);
      showToast({ title: 'Teacher updated', body: editName.trim() });
    } catch (error) {
      showToast({
        title: 'Could not update teacher',
        body: error instanceof ApiError ? error.message : 'Please try again',
        variant: 'error',
      });
    }
  };

  const handleDeactivate = async () => {
    if (!deactivateTarget) return;
    try {
      await updateTeacher.mutateAsync({
        teacherId: deactivateTarget.id,
        isActive: false,
      });
      showToast({
        title: 'Teacher deactivated',
        body: deactivateTarget.name,
      });
      setDeactivateTarget(null);
      if (editTeacher?.id === deactivateTarget.id) {
        setEditTeacher(null);
      }
    } catch (error) {
      showToast({
        title: 'Could not deactivate',
        body: error instanceof ApiError ? error.message : 'Please try again',
        variant: 'error',
      });
    }
  };

  return (
    <>
      <AdminPageHeader
        title="Teachers & assignments"
        subtitle="Staff roster and class assignments"
        actions={
          <Button label="Invite teacher" size="sm" onClick={openInvite} />
        }
      />

      <div className="mb-4 max-w-md">
        <Input
          label="Search"
          placeholder="Name, email, or subject…"
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
      </div>

      {teachersQuery.isLoading ? (
        <LoadingBlock />
      ) : teachersQuery.isError ? (
        <ErrorState
          title="Could not load teachers"
          description={
            teachersQuery.error instanceof ApiError
              ? teachersQuery.error.message
              : 'Please try again.'
          }
          onRetry={() => {
            void teachersQuery.refetch();
          }}
        />
      ) : teachers.length === 0 ? (
        <EmptyState
          title={query.trim() ? 'No teachers match' : 'No teachers yet'}
          description={
            query.trim()
              ? 'Try a different search.'
              : 'Invite a teacher to assign classes and subjects.'
          }
          action={
            query.trim() ? undefined : (
              <Button label="Invite teacher" size="sm" onClick={openInvite} />
            )
          }
        />
      ) : (
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
          <DataTable
            data={teachers}
            keyExtractor={row => row.id}
            emptyMessage="No teachers match."
            columns={[
              {
                key: 'name',
                header: 'Teacher',
                render: row => (
                  <span className="font-medium">{row.name}</span>
                ),
              },
              { key: 'email', header: 'Email', render: row => row.email },
              {
                key: 'subjects',
                header: 'Subjects',
                render: row => row.subjects.join(', ') || '—',
              },
              {
                key: 'classes',
                header: 'Classes',
                render: row => row.classes.join(', ') || '—',
              },
              {
                key: 'status',
                header: 'Status',
                render: row => (
                  <Badge
                    label={row.isActive ? row.status : 'inactive'}
                    variant={
                      !row.isActive
                        ? 'neutral'
                        : row.status === 'active'
                          ? 'success'
                          : 'warning'
                    }
                  />
                ),
              },
              {
                key: 'actions',
                header: '',
                render: row => (
                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <button
                      type="button"
                      className="text-sm text-[var(--color-primary)] hover:underline"
                      onClick={() => openEdit(row)}>
                      Edit
                    </button>
                    {row.status === 'invited' && row.isActive ? (
                      <button
                        type="button"
                        className="text-sm text-[var(--color-primary)] hover:underline disabled:opacity-50"
                        disabled={reinviteTeacher.isPending}
                        onClick={() => {
                          void handleReinvite(row);
                        }}>
                        Reinvite
                      </button>
                    ) : null}
                    {row.isActive ? (
                      <button
                        type="button"
                        className="text-sm text-[var(--color-text-secondary)] hover:underline"
                        onClick={() => setDeactivateTarget(row)}>
                        Deactivate
                      </button>
                    ) : null}
                  </div>
                ),
              },
            ]}
          />
        </div>
      )}

      {inviteOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-lg">
            <h2 className="text-lg font-semibold">Invite teacher</h2>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
              Creates a staff account and emails a temporary password
            </p>
            <div className="mt-4 flex flex-col gap-3">
              <Input
                label="Email"
                type="email"
                placeholder="teacher@school.edu.pk"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
              <Input
                label="Name"
                placeholder="Full name"
                value={displayName}
                onChange={e => setDisplayName(e.target.value)}
              />
              <Input
                label="Subjects"
                placeholder="Physics, Mathematics (comma-separated)"
                value={subjectsRaw}
                onChange={e => setSubjectsRaw(e.target.value)}
              />
              {sectionCheckboxes(inviteSectionIds, setInviteSectionIds)}
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <Button
                label="Cancel"
                variant="ghost"
                size="sm"
                onClick={() => setInviteOpen(false)}
              />
              <Button
                label="Send invite"
                size="sm"
                loading={inviteTeacher.isPending}
                onClick={() => {
                  void handleInvite();
                }}
              />
            </div>
          </div>
        </div>
      ) : null}

      <SideDrawer
        open={!!editTeacher}
        onClose={() => setEditTeacher(null)}
        title="Edit teacher"
        subtitle={editTeacher?.email}
        footer={
          <div className="flex flex-col gap-2">
            <Button
              label="Save changes"
              fullWidth
              loading={updateTeacher.isPending}
              onClick={() => {
                void handleSaveEdit();
              }}
            />
            {editTeacher?.isActive ? (
              <Button
                label="Deactivate"
                fullWidth
                variant="outline"
                onClick={() => setDeactivateTarget(editTeacher)}
              />
            ) : null}
          </div>
        }>
        {editTeacher ? (
          <div className="flex flex-col gap-3">
            <Input
              label="Name"
              value={editName}
              onChange={e => setEditName(e.target.value)}
            />
            <Input
              label="Subjects"
              placeholder="Physics, Mathematics"
              value={editSubjectsRaw}
              onChange={e => setEditSubjectsRaw(e.target.value)}
            />
            {sectionCheckboxes(editSectionIds, setEditSectionIds)}
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={editActive}
                onChange={e => setEditActive(e.target.checked)}
                className="size-4 rounded border-[var(--color-border)]"
              />
              <span>Active</span>
            </label>
          </div>
        ) : null}
      </SideDrawer>

      <ConfirmDialog
        open={!!deactivateTarget}
        title="Deactivate teacher?"
        description={
          deactivateTarget
            ? `“${deactivateTarget.name}” will be marked inactive and can no longer sign in.`
            : ''
        }
        confirmLabel="Deactivate"
        showTrashIcon
        loading={updateTeacher.isPending}
        onCancel={() => setDeactivateTarget(null)}
        onConfirm={() => {
          void handleDeactivate();
        }}
      />

      <CredentialsModal
        open={!!credentials}
        email={credentials?.email ?? ''}
        temporaryPassword={credentials?.temporaryPassword ?? ''}
        title={credentials?.title}
        onClose={() => setCredentials(null)}
      />
    </>
  );
}
