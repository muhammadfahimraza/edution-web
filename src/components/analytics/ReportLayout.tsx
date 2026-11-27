'use client';

import type { ReactNode } from 'react';
import { useParams } from 'next/navigation';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { AnalyticsKpiRow } from '@/components/analytics/AnalyticsKpiRow';
import { AnalyticsToolbar } from '@/components/analytics/AnalyticsToolbar';
import { AnalyticsFiltersProvider } from '@/components/analytics/AnalyticsFiltersContext';
import { useAnalyticsFilters } from '@/hooks/useAnalyticsFilters';
import { useAnalyticsFilterOptionsQuery } from '@/hooks/api/useAnalytics';
import type { KpiMetric } from '@/lib/analytics/types';
import type { AnalyticsToolbarProps } from '@/components/analytics/AnalyticsToolbar';

export type ReportLayoutProps = {
  title: string;
  subtitle?: string;
  kpis: KpiMetric[];
  children: ReactNode;
  onExport?: () => void;
  toolbarOptions?: Partial<AnalyticsToolbarProps>;
  actions?: ReactNode;
  /** When set, loads live term/class options for the toolbar. */
  slug?: string;
};

export function ReportLayout({
  title,
  subtitle,
  kpis,
  children,
  onExport,
  toolbarOptions,
  actions,
  slug,
}: ReportLayoutProps) {
  const { filters, draft, setDraft, apply, reset, syncDraft } = useAnalyticsFilters();
  // Fall back to the school in the URL so every report gets live term/class options.
  const params = useParams<{ slug?: string }>();
  const routeSlug = typeof params?.slug === 'string' ? params.slug : '';
  const filterOptions = useAnalyticsFilterOptionsQuery(slug ?? routeSlug);

  return (
    <>
      <AdminPageHeader title={title} subtitle={subtitle} actions={actions} />
      <div className="mb-6">
        <AnalyticsToolbar
          draft={draft}
          onChange={setDraft}
          onApply={() => {
            apply();
          }}
          onReset={() => {
            reset();
            syncDraft();
          }}
          onExport={onExport}
          showTerm
          showClass
          termOptions={filterOptions.data?.terms}
          classOptions={filterOptions.data?.classes}
          {...toolbarOptions}
        />
        <p className="mt-2 text-xs text-[var(--color-text-secondary)]">
          Active: {filters.preset}
          {filters.classId && filters.classId !== 'all' ? ` · ${filters.classId}` : ''}
          {filters.termId ? ` · ${filters.termId}` : ''}
        </p>
      </div>
      {kpis.length > 0 ? (
        <div className="mb-6">
          <AnalyticsKpiRow metrics={kpis} />
        </div>
      ) : null}
      <AnalyticsFiltersProvider filters={filters}>{children}</AnalyticsFiltersProvider>
    </>
  );
}
