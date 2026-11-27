'use client';

import { useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { Button } from '@/components/ui/Button';
import { parseAnalyticsFilters } from '@/lib/analytics/queryParams';
import { downloadAnalyticsExport } from '@/lib/api/analytics';

const EXPORTS: Array<{
  id: string;
  name: string;
  description: string;
  type: 'homework' | 'engagement' | 'attendance' | 'roster' | 'leaderboard' | 'tickets';
}> = [
  {
    id: 'ex-1',
    name: 'Homework completion',
    description: 'By class and date range',
    type: 'homework',
  },
  {
    id: 'ex-2',
    name: 'Student roster',
    description: 'All students with class sections',
    type: 'roster',
  },
  {
    id: 'ex-3',
    name: 'Engagement summary',
    description: 'Videos and quiz activity',
    type: 'engagement',
  },
  {
    id: 'ex-4',
    name: 'Leaderboard snapshot',
    description: 'Current points rankings',
    type: 'leaderboard',
  },
  {
    id: 'ex-5',
    name: 'Ticket history',
    description: 'Support tickets and their status',
    type: 'tickets',
  },
  {
    id: 'ex-6',
    name: 'Attendance',
    description: 'Present rates by class',
    type: 'attendance',
  },
];

export function ExportCenterView({ slug }: { slug: string }) {
  const searchParams = useSearchParams();
  const filters = useMemo(() => parseAnalyticsFilters(searchParams), [searchParams]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const download = async (id: string, type: (typeof EXPORTS)[number]['type']) => {
    setBusyId(id);
    setError(null);
    try {
      await downloadAnalyticsExport(slug, type, filters);
    } catch {
      setError('Export failed. Check you are signed in as principal or school admin.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <AdminPageHeader
        title="Export center"
        subtitle="Download CSV reports for your school"
      />
      {error ? <p className="mb-4 text-sm text-[var(--color-error)]">{error}</p> : null}
      <ul className="grid gap-4 sm:grid-cols-2">
        {EXPORTS.map(report => (
          <li
            key={report.id}
            className="flex flex-col justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
          >
            <div>
              <p className="font-semibold text-[var(--color-text)]">{report.name}</p>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                {report.description}
              </p>
              <p className="mt-2 text-xs text-[var(--color-text-secondary)]">Format: CSV</p>
            </div>
            <div className="mt-4">
              <Button
                label={busyId === report.id ? 'Downloading…' : 'Download CSV'}
                size="sm"
                disabled={busyId === report.id}
                onClick={() => void download(report.id, report.type)}
              />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
