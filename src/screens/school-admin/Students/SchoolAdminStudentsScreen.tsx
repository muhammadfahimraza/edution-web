'use client';

import { useMemo, useState } from 'react';
import { ConfirmDialog } from '@/components/admin/ConfirmDialog';
import { DataTable } from '@/components/admin/DataTable';
import { EmptyState } from '@/components/admin/EmptyState';
import { ErrorState } from '@/components/admin/ErrorState';
import { SideDrawer } from '@/components/admin/SideDrawer';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { AppIcon } from '@/components/ui/AppIcon';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import {
  useClassesQuery,
  useCreateStudentMutation,
  useStudentsQuery,
  useUpdateStudentMutation,
} from '@/hooks/api/useRoster';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { ApiError } from '@/lib/api/client';
import type { StudentRosterDto } from '@/lib/api/roster';
import { exportStudentsCsv } from '@/lib/files/exportStudentsCsv';
import { formatPhoneDisplay } from '@/lib/phone';
import { LoadingBlock } from '@/components/ui/Skeleton';

const PAGE_SIZE = 25;

type StatusFilter = 'all' | 'active' | 'inactive';

function parseClassLabel(label: string | null | undefined): {
  grade: string;
  section: string;
} {
  if (!label) return { grade: '', section: '' };
  const m = /^(.+)-([^-]+)$/.exec(label.trim());
  if (m) return { grade: m[1], section: m[2] };
  return { grade: label, section: '' };
}

function phoneLabel(student: StudentRosterDto) {
  return (
    student.parentPhoneDisplay?.trim() ||
    formatPhoneDisplay(student.parentPhone)
  );
}

export type SchoolAdminStudentsScreenProps = {
  slug: string;
};

/** G6 — Student roster */
export function SchoolAdminStudentsScreen({ slug }: SchoolAdminStudentsScreenProps) {
  const { showToast } = useToast();
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query, 300);
  const [classFilter, setClassFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [page, setPage] = useState(1);

  const [addOpen, setAddOpen] = useState(false);
  const [studentCode, setStudentCode] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [grade, setGrade] = useState('');
  const [section, setSection] = useState('');
  const [parentPhone, setParentPhone] = useState('');

  const [editStudent, setEditStudent] = useState<StudentRosterDto | null>(null);
  const [editName, setEditName] = useState('');
  const [editGrade, setEditGrade] = useState('');
  const [editSection, setEditSection] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editStatus, setEditStatus] = useState<'active' | 'inactive'>('active');

  const [statusConfirm, setStatusConfirm] = useState<{
    student: StudentRosterDto;
    next: 'active' | 'inactive';
  } | null>(null);

  const filters = useMemo(
    () => ({
      q: debouncedQuery.trim() || undefined,
      classSection: classFilter === 'all' ? undefined : classFilter,
      status: statusFilter === 'all' ? undefined : statusFilter,
      page,
      pageSize: PAGE_SIZE,
    }),
    [debouncedQuery, classFilter, statusFilter, page],
  );

  const studentsQuery = useStudentsQuery(slug, filters);
  const classesQuery = useClassesQuery(slug);
  const createStudent = useCreateStudentMutation(slug);
  const updateStudent = useUpdateStudentMutation(slug);

  const students = studentsQuery.data?.students ?? [];
  const total = studentsQuery.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const classOptions = useMemo(() => {
    const labels =
      classesQuery.data?.grades.flatMap(g => g.sections.map(s => s.name)) ?? [];
    return ['all', ...Array.from(new Set(labels)).sort()];
  }, [classesQuery.data?.grades]);

  const openAdd = () => {
    setStudentCode('');
    setDisplayName('');
    setGrade('');
    setSection('');
    setParentPhone('');
    setAddOpen(true);
  };

  const openEdit = (student: StudentRosterDto) => {
    const parsed = parseClassLabel(student.classSection);
    setEditStudent(student);
    setEditName(student.name);
    setEditGrade(parsed.grade);
    setEditSection(parsed.section);
    setEditPhone(student.parentPhone ?? '');
    setEditStatus(student.status);
  };

  const handleCreate = async () => {
    if (
      !studentCode.trim() ||
      !displayName.trim() ||
      !grade.trim() ||
      !section.trim() ||
      !parentPhone.trim()
    ) {
      showToast({
        title: 'All fields required',
        body: 'Student ID, name, grade, section, and parent phone are required.',
        variant: 'error',
      });
      return;
    }
    try {
      const result = await createStudent.mutateAsync({
        studentCode: studentCode.trim(),
        displayName: displayName.trim(),
        grade: grade.trim(),
        section: section.trim(),
        parentPhone: parentPhone.trim(),
      });
      setAddOpen(false);
      showToast({
        title: 'Student added',
        body: result.student.name,
      });
    } catch (error) {
      showToast({
        title: 'Could not add student',
        body: error instanceof ApiError ? error.message : 'Please try again',
        variant: 'error',
      });
    }
  };

  const handleSaveEdit = async () => {
    if (!editStudent) return;
    if (!editName.trim() || !editGrade.trim() || !editSection.trim()) {
      showToast({
        title: 'Name, grade, and section required',
        variant: 'error',
      });
      return;
    }
    try {
      await updateStudent.mutateAsync({
        studentId: editStudent.id,
        displayName: editName.trim(),
        grade: editGrade.trim(),
        section: editSection.trim(),
        parentPhone: editPhone.trim() || undefined,
        status: editStatus,
      });
      setEditStudent(null);
      showToast({ title: 'Student updated', body: editName.trim() });
    } catch (error) {
      showToast({
        title: 'Could not update student',
        body: error instanceof ApiError ? error.message : 'Please try again',
        variant: 'error',
      });
    }
  };

  const handleStatusConfirm = async () => {
    if (!statusConfirm) return;
    try {
      await updateStudent.mutateAsync({
        studentId: statusConfirm.student.id,
        status: statusConfirm.next,
      });
      showToast({
        title:
          statusConfirm.next === 'active'
            ? 'Student reactivated'
            : 'Student deactivated',
        body: statusConfirm.student.name,
      });
      setStatusConfirm(null);
      if (editStudent?.id === statusConfirm.student.id) {
        setEditStudent(null);
      }
    } catch (error) {
      showToast({
        title: 'Could not update status',
        body: error instanceof ApiError ? error.message : 'Please try again',
        variant: 'error',
      });
    }
  };

  const resetPageOnFilter = () => setPage(1);

  const hasFilters =
    Boolean(query.trim()) || classFilter !== 'all' || statusFilter !== 'all';

  return (
    <>
      <AdminPageHeader
        title="Student roster"
        subtitle={
          studentsQuery.isLoading
            ? 'Loading students…'
            : `${total} student${total === 1 ? '' : 's'}`
        }
        actions={
          <div className="flex flex-wrap gap-2">
            <Button label="Add student" size="sm" onClick={openAdd} />
            <Button
              label="Export CSV"
              size="sm"
              variant="outline"
              disabled={students.length === 0}
              onClick={() => {
                exportStudentsCsv(
                  students.map(s => ({
                    id: s.id,
                    studentId: s.studentId,
                    name: s.name,
                    classSection: s.classSection ?? '',
                    parentPhone: phoneLabel(s),
                    status: s.status,
                  })),
                );
                showToast({
                  title: 'Export started',
                  body: `Downloaded ${students.length} students as CSV.`,
                });
              }}
            />
          </div>
        }
      />

      <div className="mb-4 flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="max-w-md flex-1">
            <Input
              label="Search"
              placeholder="Name, ID, or phone…"
              value={query}
              onChange={e => {
                setQuery(e.target.value);
                resetPageOnFilter();
              }}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {(['all', 'active', 'inactive'] as const).map(s => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setStatusFilter(s);
                  resetPageOnFilter();
                }}
                className={
                  statusFilter === s
                    ? 'rounded-full bg-[var(--color-primary)] px-3 py-1.5 text-xs font-semibold text-white'
                    : 'rounded-full border border-[var(--color-border)] bg-white px-3 py-1.5 text-xs font-medium text-[var(--color-text-secondary)]'
                }>
                {s === 'all' ? 'All statuses' : s}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {classOptions.map(c => (
            <button
              key={c}
              type="button"
              onClick={() => {
                setClassFilter(c);
                resetPageOnFilter();
              }}
              className={
                classFilter === c
                  ? 'rounded-full bg-[var(--color-primary)] px-3 py-1.5 text-xs font-semibold text-white'
                  : 'rounded-full border border-[var(--color-border)] bg-white px-3 py-1.5 text-xs font-medium text-[var(--color-text-secondary)]'
              }>
              {c === 'all' ? 'All classes' : c}
            </button>
          ))}
        </div>
      </div>

      {studentsQuery.isLoading ? (
        <LoadingBlock />
      ) : studentsQuery.isError ? (
        <ErrorState
          title="Could not load students"
          description={
            studentsQuery.error instanceof ApiError
              ? studentsQuery.error.message
              : 'Please try again.'
          }
          onRetry={() => {
            void studentsQuery.refetch();
          }}
        />
      ) : students.length === 0 ? (
        <EmptyState
          title={hasFilters ? 'No students match' : 'No students yet'}
          description={
            hasFilters
              ? 'Try a different search or clear filters.'
              : 'Add a student or import a CSV to build the roster.'
          }
          action={
            hasFilters ? undefined : (
              <Button label="Add student" size="sm" onClick={openAdd} />
            )
          }
        />
      ) : (
        <>
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
            <DataTable
              data={students}
              keyExtractor={row => row.id}
              emptyMessage="No students match."
              columns={[
                {
                  key: 'id',
                  header: 'Student ID',
                  render: row => row.studentId,
                },
                {
                  key: 'name',
                  header: 'Name',
                  render: row => (
                    <span className="font-medium">{row.name}</span>
                  ),
                },
                {
                  key: 'class',
                  header: 'Class',
                  render: row => row.classSection || '—',
                },
                {
                  key: 'phone',
                  header: 'Parent phone',
                  render: row => phoneLabel(row),
                },
                {
                  key: 'status',
                  header: 'Status',
                  render: row => (
                    <Badge
                      label={row.status}
                      variant={row.status === 'active' ? 'success' : 'neutral'}
                    />
                  ),
                },
                {
                  key: 'actions',
                  header: '',
                  render: row => {
                    const isActive = row.status === 'active';
                    return (
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          aria-label={`Edit ${row.name}`}
                          title="Edit student"
                          className="inline-flex rounded-md p-1.5 text-[var(--color-primary)] hover:bg-[var(--color-primary)]/10"
                          onClick={() => openEdit(row)}>
                          <AppIcon name="pencil" size={16} />
                        </button>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={isActive}
                          aria-label={
                            isActive
                              ? `Deactivate ${row.name}`
                              : `Reactivate ${row.name}`
                          }
                          title={isActive ? 'Active' : 'Inactive'}
                          disabled={updateStudent.isPending}
                          onClick={() =>
                            setStatusConfirm({
                              student: row,
                              next: isActive ? 'inactive' : 'active',
                            })
                          }
                          className={
                            isActive
                              ? 'inline-flex h-6 w-11 shrink-0 items-center rounded-full bg-[var(--color-primary)] px-0.5 disabled:opacity-50'
                              : 'inline-flex h-6 w-11 shrink-0 items-center rounded-full bg-[var(--color-border)] px-0.5 disabled:opacity-50'
                          }>
                          <span
                            className={
                              isActive
                                ? 'h-5 w-5 translate-x-5 rounded-full bg-white shadow'
                                : 'h-5 w-5 rounded-full bg-white shadow'
                            }
                          />
                        </button>
                      </div>
                    );
                  },
                },
              ]}
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-[var(--color-text-secondary)]">
            <p>
              Page {page} of {totalPages} · {total} total
            </p>
            <div className="flex gap-2">
              <Button
                label="Previous"
                size="sm"
                variant="outline"
                disabled={page <= 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
              />
              <Button
                label="Next"
                size="sm"
                variant="outline"
                disabled={page >= totalPages}
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              />
            </div>
          </div>
        </>
      )}

      {addOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-lg">
            <h2 className="text-lg font-semibold">Add student</h2>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
              Enroll a student and link a parent phone
            </p>
            <div className="mt-4 flex flex-col gap-3">
              <Input
                label="Student ID"
                placeholder="e.g. GV-2026-001"
                value={studentCode}
                onChange={e => setStudentCode(e.target.value)}
              />
              <Input
                label="Name"
                placeholder="Full name"
                value={displayName}
                onChange={e => setDisplayName(e.target.value)}
              />
              <Input
                label="Grade"
                placeholder="e.g. 9"
                value={grade}
                onChange={e => setGrade(e.target.value)}
              />
              <Input
                label="Section"
                placeholder="e.g. A"
                value={section}
                onChange={e => setSection(e.target.value)}
              />
              <Input
                label="Parent phone"
                placeholder="+92 300 1234567"
                value={parentPhone}
                onChange={e => setParentPhone(e.target.value)}
              />
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <Button
                label="Cancel"
                variant="ghost"
                size="sm"
                onClick={() => setAddOpen(false)}
              />
              <Button
                label="Save student"
                size="sm"
                loading={createStudent.isPending}
                onClick={() => {
                  void handleCreate();
                }}
              />
            </div>
          </div>
        </div>
      ) : null}

      <SideDrawer
        open={!!editStudent}
        onClose={() => setEditStudent(null)}
        title="Edit student"
        subtitle={editStudent?.studentId}
        footer={
          <div className="flex flex-col gap-2">
            <Button
              label="Save changes"
              fullWidth
              loading={updateStudent.isPending}
              onClick={() => {
                void handleSaveEdit();
              }}
            />
            {editStudent ? (
              <Button
                label={
                  editStudent.status === 'active' ? 'Deactivate' : 'Reactivate'
                }
                fullWidth
                variant="outline"
                onClick={() =>
                  setStatusConfirm({
                    student: editStudent,
                    next:
                      editStudent.status === 'active' ? 'inactive' : 'active',
                  })
                }
              />
            ) : null}
          </div>
        }>
        {editStudent ? (
          <div className="flex flex-col gap-3">
            <Input
              label="Name"
              value={editName}
              onChange={e => setEditName(e.target.value)}
            />
            <Input
              label="Grade"
              value={editGrade}
              onChange={e => setEditGrade(e.target.value)}
            />
            <Input
              label="Section"
              value={editSection}
              onChange={e => setEditSection(e.target.value)}
            />
            <Input
              label="Parent phone"
              value={editPhone}
              onChange={e => setEditPhone(e.target.value)}
              placeholder="+92 300 1234567"
            />
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={editStatus === 'active'}
                onChange={e =>
                  setEditStatus(e.target.checked ? 'active' : 'inactive')
                }
                className="size-4 rounded border-[var(--color-border)]"
              />
              <span>Active</span>
            </label>
          </div>
        ) : null}
      </SideDrawer>

      <ConfirmDialog
        open={!!statusConfirm}
        title={
          statusConfirm?.next === 'inactive'
            ? 'Deactivate student?'
            : 'Reactivate student?'
        }
        description={
          statusConfirm
            ? statusConfirm.next === 'inactive'
              ? `“${statusConfirm.student.name}” will be marked inactive and excluded from active roster views.`
              : `“${statusConfirm.student.name}” will be marked active again.`
            : ''
        }
        confirmLabel={
          statusConfirm?.next === 'inactive' ? 'Deactivate' : 'Reactivate'
        }
        showTrashIcon={statusConfirm?.next === 'inactive'}
        danger={statusConfirm?.next === 'inactive'}
        loading={updateStudent.isPending}
        onCancel={() => setStatusConfirm(null)}
        onConfirm={() => {
          void handleStatusConfirm();
        }}
      />
    </>
  );
}
