'use client';

import { useMemo, useState } from 'react';
import { ConfirmDialog } from '@/components/admin/ConfirmDialog';
import { DataTable } from '@/components/admin/DataTable';
import { EmptyState } from '@/components/admin/EmptyState';
import { ErrorState } from '@/components/admin/ErrorState';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { AppIcon } from '@/components/ui/AppIcon';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import {
  useClassesQuery,
  useCreateClassMutation,
  useDeleteClassMutation,
  useTeachersQuery,
  useUpdateClassMutation,
} from '@/hooks/api/useRoster';
import { ApiError } from '@/lib/api/client';
import { LoadingBlock } from '@/components/ui/Skeleton';

export type SchoolAdminClassesScreenProps = {
  slug: string;
};

/** G4 — Classes & sections */
export function SchoolAdminClassesScreen({ slug }: SchoolAdminClassesScreenProps) {
  const { showToast } = useToast();
  const classesQuery = useClassesQuery(slug);
  const teachersQuery = useTeachersQuery(slug);
  const createClass = useCreateClassMutation(slug);
  const updateClass = useUpdateClassMutation(slug);
  const deleteClass = useDeleteClassMutation(slug);

  const grades = classesQuery.data?.grades ?? [];
  const teachers = teachersQuery.data?.teachers ?? [];

  const [addOpen, setAddOpen] = useState(false);
  const [addGrade, setAddGrade] = useState('');
  const [addSection, setAddSection] = useState('');
  const [addHomeroomId, setAddHomeroomId] = useState('');

  const [editRow, setEditRow] = useState<{
    id: string;
    grade: string;
    section: string;
    homeroomStaffUserId: string | null;
  } | null>(null);
  const [editGrade, setEditGrade] = useState('');
  const [editSection, setEditSection] = useState('');
  const [editHomeroomId, setEditHomeroomId] = useState('');

  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    label: string;
  } | null>(null);

  const rows = useMemo(
    () =>
      grades.flatMap(cls =>
        cls.sections.map(sec => ({
          id: sec.id,
          grade: cls.gradeLabel,
          section: sec.sectionName,
          sectionLabel: sec.name,
          students: sec.studentCount,
          homeroom: sec.homeroomTeacher ?? '—',
          homeroomStaffUserId: sec.homeroomStaffUserId,
        })),
      ),
    [grades],
  );

  const activeTeachers = useMemo(
    () => teachers.filter(t => t.isActive),
    [teachers],
  );

  const openAdd = () => {
    setAddGrade('');
    setAddSection('');
    setAddHomeroomId('');
    setAddOpen(true);
  };

  const openEdit = (row: {
    id: string;
    grade: string;
    section: string;
    homeroomStaffUserId: string | null;
  }) => {
    setEditRow(row);
    setEditGrade(row.grade.replace(/^grade\s+/i, ''));
    setEditSection(row.section);
    setEditHomeroomId(row.homeroomStaffUserId ?? '');
  };

  const handleCreate = async () => {
    if (!addGrade.trim() || !addSection.trim()) {
      showToast({
        title: 'Grade and section required',
        variant: 'error',
      });
      return;
    }
    try {
      const result = await createClass.mutateAsync({
        grade: addGrade.trim(),
        section: addSection.trim(),
        homeroomStaffUserId: addHomeroomId || null,
      });
      setAddOpen(false);
      showToast({
        title: 'Class added',
        body: result.section.name,
      });
    } catch (error) {
      showToast({
        title: 'Could not add class',
        body: error instanceof ApiError ? error.message : 'Please try again',
        variant: 'error',
      });
    }
  };

  const handleUpdate = async () => {
    if (!editRow) return;
    if (!editGrade.trim() || !editSection.trim()) {
      showToast({
        title: 'Grade and section required',
        variant: 'error',
      });
      return;
    }
    try {
      const result = await updateClass.mutateAsync({
        sectionId: editRow.id,
        grade: editGrade.trim(),
        section: editSection.trim(),
        homeroomStaffUserId: editHomeroomId || null,
      });
      setEditRow(null);
      showToast({
        title: 'Class updated',
        body: result.section.name,
      });
    } catch (error) {
      showToast({
        title: 'Could not update class',
        body: error instanceof ApiError ? error.message : 'Please try again',
        variant: 'error',
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteClass.mutateAsync(deleteTarget.id);
      showToast({ title: 'Class deleted', body: deleteTarget.label });
      setDeleteTarget(null);
    } catch (error) {
      showToast({
        title: 'Could not delete class',
        body: error instanceof ApiError ? error.message : 'Please try again',
        variant: 'error',
      });
    }
  };

  const homeroomSelect = (
    value: string,
    onChange: (id: string) => void,
  ) => (
    <label className="flex flex-col gap-1 text-sm">
      <span className="font-medium">Homeroom teacher</span>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="min-h-12 rounded-lg border border-[var(--color-border)] bg-white px-3 py-2">
        <option value="">None</option>
        {activeTeachers.map(t => (
          <option key={t.id} value={t.id}>
            {t.name}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <>
      <AdminPageHeader
        title="Classes & sections"
        subtitle="Grade levels and homeroom sections"
        actions={<Button label="Add class" size="sm" onClick={openAdd} />}
      />

      {classesQuery.isLoading ? (
        <LoadingBlock />
      ) : classesQuery.isError ? (
        <ErrorState
          title="Could not load classes"
          description={
            classesQuery.error instanceof ApiError
              ? classesQuery.error.message
              : 'Please try again.'
          }
          onRetry={() => {
            void classesQuery.refetch();
          }}
        />
      ) : rows.length === 0 ? (
        <EmptyState
          title="No classes configured"
          description="Add a grade section (e.g. Grade 9 · A) to start building your roster."
          action={<Button label="Add class" size="sm" onClick={openAdd} />}
        />
      ) : (
        <>
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
            <DataTable
              data={rows}
              keyExtractor={row => row.id}
              emptyMessage="No classes configured."
              columns={[
                {
                  key: 'grade',
                  header: 'Grade',
                  render: row => <span className="font-medium">{row.grade}</span>,
                },
                {
                  key: 'section',
                  header: 'Section',
                  render: row => row.sectionLabel,
                },
                {
                  key: 'students',
                  header: 'Students',
                  render: row => row.students,
                },
                {
                  key: 'homeroom',
                  header: 'Homeroom teacher',
                  render: row => row.homeroom,
                },
                {
                  key: 'actions',
                  header: '',
                  render: row => (
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        aria-label={`Edit ${row.sectionLabel}`}
                        title="Edit class"
                        className="inline-flex rounded-md p-1.5 text-[var(--color-primary)] hover:bg-[var(--color-primary)]/10"
                        onClick={() =>
                          openEdit({
                            id: row.id,
                            grade: row.grade,
                            section: row.section,
                            homeroomStaffUserId: row.homeroomStaffUserId,
                          })
                        }>
                        <AppIcon name="pencil" size={16} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${row.sectionLabel}`}
                        title="Delete class"
                        className="inline-flex rounded-md p-1.5 text-[var(--color-error)] hover:bg-[var(--color-error)]/10 disabled:opacity-50"
                        disabled={deleteClass.isPending}
                        onClick={() =>
                          setDeleteTarget({ id: row.id, label: row.sectionLabel })
                        }>
                        <AppIcon name="trash" size={16} />
                      </button>
                    </div>
                  ),
                },
              ]}
            />
          </div>

          <section className="mt-6 grid gap-4 sm:grid-cols-3">
            {grades.map(cls => (
              <article
                key={cls.gradeLabel}
                className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
                <h3 className="font-semibold">{cls.gradeLabel}</h3>
                <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                  {cls.sections.length} sections
                </p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {cls.sections.map(s => (
                    <Badge key={s.id} label={s.sectionName} variant="neutral" />
                  ))}
                </div>
              </article>
            ))}
          </section>
        </>
      )}

      {addOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-lg">
            <h2 className="text-lg font-semibold">Add class</h2>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
              Create a grade section (e.g. Grade 9 · A)
            </p>
            <div className="mt-4 flex flex-col gap-3">
              <Input
                label="Grade"
                placeholder="e.g. 9 or Grade 9"
                value={addGrade}
                onChange={e => setAddGrade(e.target.value)}
              />
              <Input
                label="Section"
                placeholder="e.g. A"
                value={addSection}
                onChange={e => setAddSection(e.target.value)}
              />
              {homeroomSelect(addHomeroomId, setAddHomeroomId)}
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <Button
                label="Cancel"
                variant="ghost"
                size="sm"
                onClick={() => setAddOpen(false)}
              />
              <Button
                label="Save class"
                size="sm"
                loading={createClass.isPending}
                onClick={() => {
                  void handleCreate();
                }}
              />
            </div>
          </div>
        </div>
      ) : null}

      {editRow ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-lg">
            <h2 className="text-lg font-semibold">Edit class</h2>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
              {editRow.grade} · {editRow.section}
            </p>
            <div className="mt-4 flex flex-col gap-3">
              <Input
                label="Grade"
                placeholder="e.g. 9 or Grade 9"
                value={editGrade}
                onChange={e => setEditGrade(e.target.value)}
              />
              <Input
                label="Section"
                placeholder="e.g. A"
                value={editSection}
                onChange={e => setEditSection(e.target.value)}
              />
              {homeroomSelect(editHomeroomId, setEditHomeroomId)}
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <Button
                label="Cancel"
                variant="ghost"
                size="sm"
                onClick={() => setEditRow(null)}
              />
              <Button
                label="Save changes"
                size="sm"
                loading={updateClass.isPending}
                onClick={() => {
                  void handleUpdate();
                }}
              />
            </div>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete class?"
        description={
          deleteTarget
            ? `“${deleteTarget.label}” will be permanently removed. Classes with students cannot be deleted.`
            : ''
        }
        confirmLabel="Delete class"
        showTrashIcon
        loading={deleteClass.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          void handleConfirmDelete();
        }}
      />
    </>
  );
}
