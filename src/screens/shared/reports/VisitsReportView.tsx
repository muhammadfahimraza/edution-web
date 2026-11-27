'use client';

import { useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { DataTable } from '@/components/admin/DataTable';
import { ReportLayout } from '@/components/analytics/ReportLayout';
import { parseAnalyticsFilters } from '@/lib/analytics/queryParams';
import { useVisitsReportQuery } from '@/hooks/api/useAnalytics';
import { LoadingBlock } from '@/components/ui/Skeleton';

export function VisitsReportView({ slug }: { slug: string }) {
  const searchParams = useSearchParams();
  const filters = useMemo(() => parseAnalyticsFilters(searchParams), [searchParams]);
  const reportQuery = useVisitsReportQuery(slug, filters);
  const report = reportQuery.data;
  const rows = (report?.rows ?? []) as Array<{
    id: string;
    visitDate?: string;
    assessor?: string;
    classesVisited?: number;
    avgScore?: number;
    pointsAwarded?: number;
    notes?: string;
  }>;

  return (
    <ReportLayout
      title="Visit assessments"
      subtitle="Field assessor visits and scores"
      kpis={
        report?.kpis ?? [
          { label: 'Scheduled', value: '0', trend: 'neutral' },
          { label: 'Completed', value: '0', trend: 'neutral' },
          { label: 'This month', value: '0', trend: 'neutral' },
        ]
      }
      toolbarOptions={{ showClass: false }}
      slug={slug}
    >
      {reportQuery.isPending ? (
        <LoadingBlock />
      ) : (
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
          <DataTable
            data={rows}
            keyExtractor={row => row.id}
            emptyMessage="No field visits yet. Visits will appear here once Module 13 is live."
            columns={[
              { key: 'date', header: 'Date', render: row => row.visitDate ?? '—' },
              { key: 'assessor', header: 'Assessor', render: row => row.assessor ?? '—' },
              { key: 'classes', header: 'Classes', render: row => row.classesVisited ?? 0 },
              { key: 'score', header: 'Avg score', render: row => row.avgScore ?? '—' },
              { key: 'points', header: 'Points', render: row => row.pointsAwarded ?? 0 },
              { key: 'notes', header: 'Notes', render: row => row.notes ?? '' },
            ]}
          />
        </div>
      )}
    </ReportLayout>
  );
}
