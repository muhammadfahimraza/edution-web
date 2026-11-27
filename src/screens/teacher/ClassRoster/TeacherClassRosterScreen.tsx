'use client';

import { useEffect, useMemo, useState } from 'react';
import { DataTable } from '@/components/admin/DataTable';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import {
  useTeacherClassesQuery,
  useTeacherRosterQuery,
} from '@/hooks/api/useTeacher';
import { useAwardTeacherPointsMutation } from '@/hooks/api/useRewards';
import { ApiError } from '@/lib/api/client';
import type { TeacherRosterStudentDto } from '@/lib/api/teacher';

export function TeacherClassRosterScreen({ slug }: { slug: string }) {
  const { showToast } = useToast();
  const classesQuery = useTeacherClassesQuery(slug);
  const classes = classesQuery.data?.classes ?? [];
  const [classSectionId, setClassSectionId] = useState<string | undefined>();
  const [query, setQuery] = useState('');
  const [awardStudent, setAwardStudent] = useState<TeacherRosterStudentDto | null>(
    null,
  );
  const [awardPoints, setAwardPoints] = useState('10');
  const [awardNote, setAwardNote] = useState('');

  const rosterQuery = useTeacherRosterQuery(slug, classSectionId);
  const awardMutation = useAwardTeacherPointsMutation(slug);

  useEffect(() => {
    if (!classSectionId && classes[0]) {
      setClassSectionId(classes[0].id);
    }
  }, [classes, classSectionId]);

  useEffect(() => {
    const err = classesQuery.error ?? rosterQuery.error;
    if (err instanceof ApiError) {
      showToast({
        title: 'Could not load roster',
        body: err.message,
        variant: 'error',
      });
    }
  }, [classesQuery.error, rosterQuery.error, showToast]);

  const roster = rosterQuery.data?.students ?? [];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return roster;
    return roster.filter(
      s =>
        s.name.toLowerCase().includes(q) ||
        s.studentId.toLowerCase().includes(q),
    );
  }, [roster, query]);

  const openAwardDialog = (student: TeacherRosterStudentDto) => {
    setAwardStudent(student);
    setAwardPoints('10');
    setAwardNote('');
  };

  const closeAwardDialog = () => {
    if (awardMutation.isPending) return;
    setAwardStudent(null);
  };

  const submitAward = () => {
    if (!awardStudent) return;
    const points = Number.parseInt(awardPoints, 10);
    if (!Number.isInteger(points) || points < 1 || points > 100) {
      showToast({
        title: 'Invalid points',
        body: 'Enter a whole number between 1 and 100.',
        variant: 'error',
      });
      return;
    }

    const idempotencyKey = `teacher-award-${awardStudent.id}-${crypto.randomUUID()}`;
    awardMutation.mutate(
      {
        studentId: awardStudent.id,
        body: {
          points,
          note: awardNote.trim() || undefined,
        },
        idempotencyKey,
      },
      {
        onSuccess: result => {
          showToast({
            title: result.replayed ? 'Points already awarded' : 'Points awarded',
            body: `${awardStudent.name} · +${points} pts (balance ${result.balance})`,
          });
          setAwardStudent(null);
        },
        onError: err => {
          showToast({
            title: 'Could not award points',
            body: err instanceof ApiError ? err.message : 'Request failed',
            variant: 'error',
          });
        },
      },
    );
  };

  return (
    <>
      <AdminPageHeader title="Class roster" subtitle="Students in your classes" />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex flex-wrap gap-2">
          {classes.length === 0 && !classesQuery.isLoading ? (
            <p className="text-sm text-[var(--color-text-secondary)]">
              No class assignments yet.
            </p>
          ) : null}
          {classes.map(c => (
            <button
              key={c.id}
              type="button"
              onClick={() => setClassSectionId(c.id)}
              className={
                classSectionId === c.id
                  ? 'rounded-full bg-[var(--color-primary)] px-4 py-1.5 text-sm font-semibold text-white'
                  : 'rounded-full border border-[var(--color-border)] bg-white px-4 py-1.5 text-sm font-medium text-[var(--color-text-secondary)]'
              }>
              {c.label}
            </button>
          ))}
        </div>
        <div className="max-w-xs flex-1">
          <Input
            label="Search"
            placeholder="Name or ID…"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
        {rosterQuery.isLoading ? (
          <p className="p-4 text-sm text-[var(--color-text-secondary)]">
            Loading…
          </p>
        ) : (
          <DataTable
            data={filtered}
            keyExtractor={row => row.id}
            emptyMessage="No students."
            columns={[
              { key: 'id', header: 'Student ID', render: row => row.studentId },
              {
                key: 'name',
                header: 'Name',
                render: row => <span className="font-medium">{row.name}</span>,
              },
              {
                key: 'phone',
                header: 'Parent phone',
                render: row => row.parentPhone || '—',
              },
              {
                key: 'actions',
                header: '',
                render: row => (
                  <Button
                    label="Award points"
                    size="sm"
                    variant="ghost"
                    onClick={() => openAwardDialog(row)}
                  />
                ),
              },
            ]}
          />
        )}
      </div>

      {awardStudent ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-lg">
            <h2 className="text-lg font-semibold">Award points</h2>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
              {awardStudent.name} · {awardStudent.studentId}
            </p>
            <div className="mt-4 flex flex-col gap-3">
              <Input
                label="Points (1–100)"
                type="number"
                min={1}
                max={100}
                value={awardPoints}
                onChange={e => setAwardPoints(e.target.value)}
              />
              <Input
                label="Note (optional)"
                placeholder="Reason for the award…"
                value={awardNote}
                onChange={e => setAwardNote(e.target.value)}
              />
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <Button
                label="Cancel"
                variant="ghost"
                size="sm"
                disabled={awardMutation.isPending}
                onClick={closeAwardDialog}
              />
              <Button
                label="Award points"
                size="sm"
                loading={awardMutation.isPending}
                onClick={() => {
                  void submitAward();
                }}
              />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
