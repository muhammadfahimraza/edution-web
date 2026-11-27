'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { DataTable } from '@/components/admin/DataTable';
import { ReportLayout } from '@/components/analytics/ReportLayout';
import { Badge } from '@/components/ui/Badge';
import { schoolPrincipalBasePath } from '@/lib/schoolPortal';
import { useAtRiskQuery } from '@/hooks/api/useAnalytics';
import { cn } from '@/lib/utils';
import { LoadingBlock } from '@/components/ui/Skeleton';

type AtRiskReason = 'homework' | 'attendance' | 'engagement';

const reasonVariant: Record<AtRiskReason, 'warning' | 'error' | 'accent'> = {
  homework: 'warning',
  attendance: 'error',
  engagement: 'accent',
};

export function PrincipalAtRiskScreen({ slug }: { slug: string }) {
  const base = schoolPrincipalBasePath(slug);
  const [gradeFilter, setGradeFilter] = useState('all');
  const [classFilter, setClassFilter] = useState('all');
  const [reasonFilter, setReasonFilter] = useState<'all' | AtRiskReason>('all');

  // Fetch full list so grade/class option chips stay stable while filtering.
  const atRiskQuery = useAtRiskQuery(slug);
  const allRows = atRiskQuery.data ?? [];

  const grades = useMemo(
    () => ['all', ...new Set(allRows.map(r => r.grade).filter(Boolean))],
    [allRows],
  );
  const classes = useMemo(
    () => ['all', ...new Set(allRows.map(r => r.classSection).filter(Boolean))],
    [allRows],
  );

  const filtered = useMemo(() => {
    return allRows.filter(row => {
      if (gradeFilter !== 'all' && row.grade !== gradeFilter) return false;
      if (classFilter !== 'all' && row.classSection !== classFilter) return false;
      if (reasonFilter !== 'all' && !row.reasons.includes(reasonFilter)) return false;
      return true;
    });
  }, [allRows, gradeFilter, classFilter, reasonFilter]);

  return (
    <ReportLayout
      title="At-risk students"
      subtitle="Students below homework, attendance, or engagement thresholds"
      slug={slug}
      kpis={[
        { label: 'Flagged students', value: String(allRows.length), trend: 'neutral' },
        {
          label: 'Homework risk',
          value: String(allRows.filter(r => r.reasons.includes('homework')).length),
          trend: 'down',
        },
        {
          label: 'Attendance risk',
          value: String(allRows.filter(r => r.reasons.includes('attendance')).length),
          trend: 'down',
        },
        {
          label: 'Engagement risk',
          value: String(allRows.filter(r => r.reasons.includes('engagement')).length),
          trend: 'down',
        },
      ]}
    >
      <div className="mb-4 flex flex-wrap gap-3">
        <FilterSelect label="Grade" value={gradeFilter} options={grades} onChange={setGradeFilter} />
        <FilterSelect
          label="Class"
          value={classFilter}
          options={classes}
          onChange={setClassFilter}
        />
        <FilterSelect
          label="Risk type"
          value={reasonFilter}
          options={['all', 'homework', 'attendance', 'engagement']}
          onChange={v => setReasonFilter(v as typeof reasonFilter)}
        />
      </div>

      {atRiskQuery.isPending ? (
        <LoadingBlock />
      ) : atRiskQuery.isError ? (
        <p className="text-sm text-[var(--color-error)]">Could not load at-risk students.</p>
      ) : (
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
          <DataTable
            data={filtered}
            keyExtractor={row => row.id}
            emptyMessage="No students match these filters."
            columns={[
              {
                key: 'name',
                header: 'Student',
                render: row => (
                  <div>
                    <p className="font-medium">{row.name}</p>
                    <p className="text-xs text-[var(--color-text-secondary)]">{row.studentId}</p>
                  </div>
                ),
              },
              { key: 'class', header: 'Class', render: row => row.classSection },
              {
                key: 'reasons',
                header: 'Risk',
                render: row => (
                  <div className="flex flex-wrap gap-1">
                    {row.reasons.map(r => (
                      <Badge
                        key={r}
                        label={r}
                        variant={reasonVariant[r as AtRiskReason] ?? 'neutral'}
                      />
                    ))}
                  </div>
                ),
              },
              {
                key: 'detail',
                header: 'Detail',
                render: row => (
                  <span className="text-sm text-[var(--color-text-secondary)]">{row.detail}</span>
                ),
              },
              {
                key: 'actions',
                header: '',
                render: () => (
                  <Link
                    href={`${base}/homework`}
                    className="text-sm text-[var(--color-primary)] hover:underline"
                  >
                    Review class
                  </Link>
                ),
              },
            ]}
          />
        </div>
      )}
    </ReportLayout>
  );
}

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-medium text-[var(--color-text-secondary)]">{label}</span>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className={cn(
          'min-h-10 rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm',
          'focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]',
        )}
      >
        {options.map(opt => (
          <option key={opt} value={opt}>
            {opt === 'all' ? 'All' : opt}
          </option>
        ))}
      </select>
    </div>
  );
}
