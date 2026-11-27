'use client';

import { useEffect } from 'react';
import { TimetableGrid } from '@/components/admin/TimetableGrid';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { useToast } from '@/components/ui/Toast';
import { useTeacherTimetableQuery } from '@/hooks/api/useTeacher';
import { ApiError } from '@/lib/api/client';
import type { TimetablePeriod } from '@/mocks/schoolAdminG4G12.mock';
import { LoadingBlock } from '@/components/ui/Skeleton';

export function TeacherTimetableScreen({ slug }: { slug: string }) {
  const { showToast } = useToast();
  const timetableQuery = useTeacherTimetableQuery(slug);

  useEffect(() => {
    if (timetableQuery.error instanceof ApiError) {
      showToast({
        title: 'Could not load timetable',
        body: timetableQuery.error.message,
        variant: 'error',
      });
    }
  }, [timetableQuery.error, showToast]);

  const periods = (timetableQuery.data?.grid ?? []) as TimetablePeriod[];

  return (
    <>
      <AdminPageHeader
        title="My timetable"
        subtitle="Weekly teaching schedule"
      />
      {timetableQuery.isLoading ? (
        <LoadingBlock />
      ) : periods.length === 0 ? (
        <p className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-sm text-[var(--color-text-secondary)]">
          No timetable periods assigned yet. Ask your school admin to set the
          weekly schedule.
        </p>
      ) : (
        <TimetableGrid periods={periods} />
      )}
    </>
  );
}
