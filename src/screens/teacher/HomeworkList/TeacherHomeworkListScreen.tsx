'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { HomeworkCard, type HomeworkCardData } from '@/components/shared/HomeworkCard';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import {
  useTeacherClassesQuery,
  useTeacherHomeworkQuery,
} from '@/hooks/api/useTeacherHomework';
import { ApiError } from '@/lib/api/client';
import type { TeacherHomeworkListItemDto } from '@/lib/api/teacher-homework';
import { schoolTeacherBasePath } from '@/lib/schoolPortal';
import { LoadingBlock } from '@/components/ui/Skeleton';

function formatDueDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function toCardData(row: TeacherHomeworkListItemDto): HomeworkCardData {
  return {
    id: row.id,
    title: row.title,
    classSection: row.classLabel,
    dueDate: formatDueDate(row.dueAt),
    status: row.status,
    submittedCount: row.submissionCount,
    totalStudents: row.totalStudents,
  };
}

export function TeacherHomeworkListScreen({ slug }: { slug: string }) {
  const router = useRouter();
  const { showToast } = useToast();
  const base = schoolTeacherBasePath(slug);
  const [classFilter, setClassFilter] = useState<string>('all');

  const classesQuery = useTeacherClassesQuery(slug);
  const homeworkQuery = useTeacherHomeworkQuery(slug, {
    classSectionId: classFilter === 'all' ? undefined : classFilter,
  });

  const classes = classesQuery.data?.classes ?? [];
  const homework = useMemo(
    () => (homeworkQuery.data?.homework ?? []).map(toCardData),
    [homeworkQuery.data?.homework],
  );

  useEffect(() => {
    const err = classesQuery.error ?? homeworkQuery.error;
    if (err instanceof ApiError) {
      showToast({
        title: 'Could not load homework',
        body: err.message,
        variant: 'error',
      });
    }
  }, [classesQuery.error, homeworkQuery.error, showToast]);

  return (
    <>
      <AdminPageHeader
        title="Homework by class"
        subtitle="All assignments you created"
        actions={
          <Link href={`${base}/homework/new`}>
            <Button label="Create" size="sm" />
          </Link>
        }
      />

      <div className="mb-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setClassFilter('all')}
          className={
            classFilter === 'all'
              ? 'rounded-full bg-[var(--color-primary)] px-4 py-1.5 text-sm font-semibold text-white'
              : 'rounded-full border border-[var(--color-border)] bg-white px-4 py-1.5 text-sm font-medium text-[var(--color-text-secondary)]'
          }>
          All classes
        </button>
        {classes.map(c => (
          <button
            key={c.id}
            type="button"
            onClick={() => setClassFilter(c.id)}
            className={
              classFilter === c.id
                ? 'rounded-full bg-[var(--color-primary)] px-4 py-1.5 text-sm font-semibold text-white'
                : 'rounded-full border border-[var(--color-border)] bg-white px-4 py-1.5 text-sm font-medium text-[var(--color-text-secondary)]'
            }>
            {c.label}
          </button>
        ))}
      </div>

      {homeworkQuery.isLoading ? (
        <LoadingBlock />
      ) : homework.length === 0 ? (
        <p className="text-sm text-[var(--color-text-secondary)]">
          No homework yet. Create an assignment to get started.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {homework.map(hw => (
            <HomeworkCard
              key={hw.id}
              homework={hw}
              onClick={() => router.push(`${base}/submissions?homework=${hw.id}`)}
            />
          ))}
        </div>
      )}
    </>
  );
}
