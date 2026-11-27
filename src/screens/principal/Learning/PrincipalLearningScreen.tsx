'use client';

import { useMemo, useState } from 'react';
import { DataTable } from '@/components/admin/DataTable';
import { ReportLayout } from '@/components/analytics/ReportLayout';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import {
  usePreviewSchoolLearnMutation,
  useSchoolLearnPacksQuery,
  useSchoolLearnSettingsQuery,
} from '@/hooks/api/useLearn';
import { ApiError } from '@/lib/api/client';

export function PrincipalLearningScreen({ slug }: { slug: string }) {
  const settingsQuery = useSchoolLearnSettingsQuery(slug);
  const packsQuery = useSchoolLearnPacksQuery(slug);
  const preview = usePreviewSchoolLearnMutation(slug);
  const [gradeLabel, setGradeLabel] = useState('');
  const [previewItems, setPreviewItems] = useState<
    Array<{ title?: string; channelTitle?: string; surface?: string }>
  >([]);
  const [error, setError] = useState<string | null>(null);

  const packs = packsQuery.data ?? [];
  const published = packs.filter(p => p.status === 'published').length;
  const draft = packs.filter(p => p.status === 'draft').length;
  const clipCount = packs.reduce((n, p) => n + (p._count?.items ?? 0), 0);

  const packRows = useMemo(
    () =>
      packs.map(p => ({
        id: p.id,
        title: p.title,
        status: p.status,
        items: p._count?.items ?? 0,
        assignments: p._count?.assignments ?? 0,
      })),
    [packs],
  );

  const onPreview = async () => {
    setError(null);
    try {
      const res = await preview.mutateAsync({
        gradeLabel: gradeLabel.trim() || undefined,
      });
      setPreviewItems(
        res.schoolPicks.map(i => ({
          title: String(i.title ?? i.contentKey ?? 'Clip'),
          channelTitle: String(i.channelTitle ?? ''),
          surface: String(i.surface ?? ''),
        })),
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Preview failed');
    }
  };

  const settings = settingsQuery.data;

  return (
    <ReportLayout
      title="Learn & Spotlight"
      subtitle="Live school curation summary (platform catalog always available)"
      kpis={[
        {
          label: 'Learn surface',
          value: settings?.learnEnabled === false ? 'Off' : 'On',
        },
        {
          label: 'Spotlight surface',
          value: settings?.spotlightEnabled === false ? 'Off' : 'On',
        },
        { label: 'Published packs', value: String(published) },
        { label: 'Draft packs', value: String(draft), trend: draft ? 'down' : undefined },
      ]}>
      <section className="mb-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <h2 className="text-sm font-semibold">School packs</h2>
        <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
          {clipCount} curated YouTube clips across {packs.length} packs. Students
          also see platform-hosted topics.
        </p>
        <div className="mt-4">
          <DataTable
            data={packRows}
            keyExtractor={row => row.id}
            emptyMessage="No school Learn packs yet — platform defaults still apply."
            columns={[
              {
                key: 'title',
                header: 'Pack',
                render: row => <span className="font-medium">{row.title}</span>,
              },
              { key: 'status', header: 'Status', render: row => row.status },
              { key: 'items', header: 'Clips', render: row => row.items },
              {
                key: 'assignments',
                header: 'Assignments',
                render: row => row.assignments,
              },
            ]}
          />
        </div>
      </section>

      <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <h2 className="text-sm font-semibold">Preview coverage</h2>
        <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
          What a student in a grade (or school-wide) would see from published
          school picks.
        </p>
        <div className="mt-3 flex max-w-md flex-col gap-3 sm:flex-row sm:items-end">
          <Input
            label="Grade label (optional)"
            value={gradeLabel}
            onChange={e => setGradeLabel(e.target.value)}
            placeholder="e.g. Grade 5"
          />
          <Button
            label="Preview"
            size="sm"
            onClick={() => void onPreview()}
            disabled={preview.isPending}
          />
        </div>
        {error ? (
          <p className="mt-2 text-sm text-[var(--color-error)]">{error}</p>
        ) : null}
        {previewItems.length > 0 ? (
          <div className="mt-4">
            <DataTable
              data={previewItems.map((row, i) => ({ ...row, id: String(i) }))}
              keyExtractor={row => row.id}
              columns={[
                {
                  key: 'title',
                  header: 'Title',
                  render: row => row.title,
                },
                {
                  key: 'channel',
                  header: 'Channel',
                  render: row => row.channelTitle,
                },
                {
                  key: 'surface',
                  header: 'Surface',
                  render: row => row.surface || '—',
                },
              ]}
            />
          </div>
        ) : null}
      </section>
    </ReportLayout>
  );
}
