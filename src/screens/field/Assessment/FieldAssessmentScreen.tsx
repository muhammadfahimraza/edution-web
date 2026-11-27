'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Textarea';
import { useToast } from '@/components/ui/Toast';
import {
  useCreateFieldAssessmentMutation,
  useFieldClassStudentsQuery,
  useFieldVisitQuery,
} from '@/hooks/api/useField';
import { ApiError } from '@/lib/api/client';
import { assessmentTopics, rubricLevels } from '@/lib/api/field';
import { LoadingBlock } from '@/components/ui/Skeleton';

/** J4 — Assessment form */
export function FieldAssessmentScreen({
  slug,
  visitId,
  classId,
}: {
  slug: string;
  visitId: string;
  classId: string;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const visitQuery = useFieldVisitQuery(visitId);
  const studentsQuery = useFieldClassStudentsQuery(visitId, classId);
  const createAssessment = useCreateFieldAssessmentMutation(visitId);

  const visit = visitQuery.data;
  const cls = visit?.classes?.find(c => c.id === classId);
  const students = studentsQuery.data?.students ?? [];

  const [topic, setTopic] = useState<string>(assessmentTopics[0]);
  const [score, setScore] = useState(4);
  const [studentId, setStudentId] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (students.length > 0 && !studentId) {
      setStudentId(students[0].id);
    }
  }, [students, studentId]);

  if (visitQuery.isPending || studentsQuery.isPending) {
    return <LoadingBlock />;
  }

  if (visitQuery.isError || !visit || !cls) {
    return <p className="text-sm text-[var(--color-error)]">Class not found.</p>;
  }

  const submit = () => {
    createAssessment.mutate(
      {
        classSectionId: classId,
        topic,
        rubricScore: score,
        notes: notes.trim() || undefined,
        spotlightStudentId: studentId || undefined,
      },
      {
        onSuccess: assessment => {
          if (!studentId) {
            showToast({ title: 'Assessment saved', body: cls.label });
            router.push(`/s/${slug}/field/visits/${visitId}/classes`);
            return;
          }
          const student = students.find(s => s.id === studentId);
          const params = new URLSearchParams({
            classId,
            assessmentId: assessment.id,
            student: student?.name ?? '',
            studentId,
            topic,
            score: String(score),
          });
          router.push(
            `/s/${slug}/field/visits/${visitId}/points?${params.toString()}`,
          );
        },
        onError: err => {
          showToast({
            title: 'Assessment failed',
            body: err instanceof ApiError ? err.message : 'Could not save assessment',
            variant: 'error',
          });
        },
      },
    );
  };

  return (
    <>
      <header className="mb-4">
        <p className="text-xs font-medium uppercase tracking-wide text-[var(--color-text-secondary)]">
          Assessment
        </p>
        <h1 className="text-xl font-bold">{cls.label}</h1>
        <p className="text-sm text-[var(--color-text-secondary)]">{visit.schoolName}</p>
      </header>

      <div className="flex flex-col gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
        <div>
          <label htmlFor="topic" className="mb-1 block text-sm font-medium">
            Topic
          </label>
          <select
            id="topic"
            value={topic}
            onChange={e => setTopic(e.target.value)}
            className="w-full rounded-lg border border-[var(--color-border)] bg-white px-3 py-2 text-sm">
            {assessmentTopics.map(t => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div>
          <p className="mb-2 text-sm font-medium">Rubric score</p>
          <div className="flex flex-wrap gap-2">
            {rubricLevels.map(r => (
              <button
                key={r.score}
                type="button"
                onClick={() => setScore(r.score)}
                className={
                  score === r.score
                    ? 'rounded-full bg-[var(--color-primary)] px-3 py-1.5 text-xs font-semibold text-white'
                    : 'rounded-full border border-[var(--color-border)] bg-white px-3 py-1.5 text-xs font-medium text-[var(--color-text-secondary)]'
                }>
                {r.score} · {r.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="student" className="mb-1 block text-sm font-medium">
            Spotlight student (optional)
          </label>
          <select
            id="student"
            value={studentId}
            onChange={e => setStudentId(e.target.value)}
            className="w-full rounded-lg border border-[var(--color-border)] bg-white px-3 py-2 text-sm">
            {students.length === 0 ? (
              <option value="">No students</option>
            ) : (
              students.map(s => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))
            )}
          </select>
        </div>

        <Textarea
          label="Observations"
          value={notes}
          onChange={e => setNotes(e.target.value)}
          rows={3}
          placeholder="Brief notes for this class…"
        />
      </div>

      <Button
        label={
          createAssessment.isPending
            ? 'Saving…'
            : 'Continue to points award'
        }
        fullWidth
        className="mt-4"
        onClick={submit}
        disabled={createAssessment.isPending}
      />
    </>
  );
}
