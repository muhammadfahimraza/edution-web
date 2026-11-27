'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { ApiError } from '@/lib/api/client';
import { useTeacherDashboardQuery } from '@/hooks/api/useTeacher';
import { schoolTeacherBasePath } from '@/lib/schoolPortal';
import { cn } from '@/lib/utils';
import { LoadingBlock } from '@/components/ui/Skeleton';

export function TeacherDashboardScreen({ slug }: { slug: string }) {
  const base = schoolTeacherBasePath(slug);
  const { showToast } = useToast();
  const dashboardQuery = useTeacherDashboardQuery(slug);

  useEffect(() => {
    if (dashboardQuery.error instanceof ApiError) {
      showToast({
        title: 'Could not load dashboard',
        body: dashboardQuery.error.message,
        variant: 'error',
      });
    }
  }, [dashboardQuery.error, showToast]);

  // Set after mount so server and browser clocks cannot disagree during hydration.
  const [greeting, setGreeting] = useState('Welcome back');
  useEffect(() => {
    const hour = new Date().getHours();
    setGreeting(hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening');
  }, []);

  const me = dashboardQuery.data?.me;
  const todayClasses = dashboardQuery.data?.todayClasses ?? [];
  const firstName = (me?.displayName ?? 'Teacher').split(' ')[0];
  const classLabels =
    me?.classSections?.length ? me.classSections.join(', ') : 'your classes';

  return (
    <>
      <AdminPageHeader
        title={`${greeting}, ${firstName}`}
        subtitle={
          dashboardQuery.isLoading
            ? 'Loading today’s classes…'
            : `Today’s classes · ${classLabels}`
        }
        actions={
          <Link href={`${base}/homework/new`}>
            <Button label="Create homework" size="sm" />
          </Link>
        }
      />

      <section>
        <h2 className="mb-3 text-lg font-semibold">Today’s schedule</h2>
        {dashboardQuery.isLoading ? (
          <LoadingBlock />
        ) : todayClasses.length === 0 ? (
          <p className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-sm text-[var(--color-text-secondary)]">
            No classes on the timetable for today.
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {todayClasses.map(c => (
              <li
                key={c.id}
                className={cn(
                  'flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-[var(--color-surface)] p-4',
                  c.isNow
                    ? 'border-[var(--color-primary)] ring-1 ring-[var(--color-primary)]'
                    : 'border-[var(--color-border)]',
                )}>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold">
                      {c.classSection} — {c.subject}
                    </p>
                    {c.isNow ? <Badge label="Now" variant="primary" /> : null}
                  </div>
                  <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                    {c.time}
                    {c.room ? ` · Room ${c.room}` : ''}
                  </p>
                </div>
                <Link href={`${base}/roster`}>
                  <Button label="Roster" size="sm" variant="outline" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-8 flex flex-wrap gap-2">
        <Link href={`${base}/submissions`}>
          <Button
            label={
              dashboardQuery.data?.pendingSubmissions
                ? `Grade submissions (${dashboardQuery.data.pendingSubmissions})`
                : 'Grade submissions'
            }
            variant="outline"
            size="sm"
          />
        </Link>
        <Link href={`${base}/chat`}>
          <Button label="Class chat" variant="outline" size="sm" />
        </Link>
        <Link href={`${base}/timetable`}>
          <Button label="Full timetable" variant="ghost" size="sm" />
        </Link>
      </section>
    </>
  );
}
