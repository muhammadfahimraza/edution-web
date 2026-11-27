'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { DataTable } from '@/components/admin/DataTable';
import { SideDrawer } from '@/components/admin/SideDrawer';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { useToast } from '@/components/ui/Toast';
import { createTeacherAnnouncement } from '@/lib/api/teacher';
import { useClassesQuery } from '@/hooks/api/useRoster';
import { useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query/keys';
import { usePrincipalAnnouncementsQuery } from '@/hooks/api/useAnalytics';
import { cn } from '@/lib/utils';
import { LoadingBlock } from '@/components/ui/Skeleton';

type AnnouncementRow = {
  id: string;
  title: string;
  body: string;
  publishedAt: string;
  classSection: string;
  authorName: string | null;
};

export function PrincipalAnnouncementComposerScreen() {
  const params = useParams();
  const slug = typeof params.slug === 'string' ? params.slug : '';
  const { showToast } = useToast();
  const [tab, setTab] = useState<'compose' | 'history'>('history');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [audience, setAudience] = useState('all');
  const [selected, setSelected] = useState<AnnouncementRow | null>(null);
  const queryClient = useQueryClient();
  const classesQuery = useClassesQuery(slug);
  const [sending, setSending] = useState(false);
  const sectionOptions = (classesQuery.data?.grades ?? []).flatMap(g =>
    g.sections.map(sec => ({ id: sec.id, label: sec.name })),
  );
  const announcementsQuery = usePrincipalAnnouncementsQuery(slug);
  const announcements = announcementsQuery.data ?? [];

  const publish = async () => {
    if (!title.trim() || !body.trim()) {
      showToast({ title: 'Title and message required', variant: 'error' });
      return;
    }
    setSending(true);
    try {
      await createTeacherAnnouncement(slug, {
        title: title.trim(),
        body: body.trim(),
        classSectionId: audience === 'all' ? null : audience,
      });
      showToast({ title: 'Announcement sent', variant: 'success' });
      setTitle('');
      setBody('');
      setAudience('all');
      await queryClient.invalidateQueries({ queryKey: queryKeys.analytics.announcements(slug) });
      setTab('history');
    } catch (err) {
      showToast({
        title: 'Could not send announcement',
        body: err instanceof Error ? err.message : undefined,
        variant: 'error',
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <AdminPageHeader title="School-wide announcements" subtitle="Compose and review messages" />

      <div className="mb-4 flex gap-2">
        {(['compose', 'history'] as const).map(t => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={cn(
              'rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
              tab === t
                ? 'bg-[var(--color-primary)] text-white'
                : 'border border-[var(--color-border)] bg-white text-[var(--color-text-secondary)]',
            )}
          >
            {t === 'compose' ? 'Compose' : 'History'}
          </button>
        ))}
      </div>

      {tab === 'compose' ? (
        <div className="mx-auto flex max-w-xl flex-col gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
          <Input
            label="Title"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Announcement title"
          />
          <Textarea
            label="Message"
            value={body}
            onChange={e => setBody(e.target.value)}
            rows={6}
            placeholder="Write your message…"
          />
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium">Audience</span>
            <select
              value={audience}
              onChange={e => setAudience(e.target.value)}
              className="rounded-lg border border-[var(--color-border)] bg-white px-3 py-2"
            >
              <option value="all">Whole school (students &amp; parents)</option>
              {sectionOptions.map(o => (
                <option key={o.id} value={o.id}>
                  Class {o.label}
                </option>
              ))}
            </select>
          </label>
          <Button label={sending ? 'Sending…' : 'Send announcement'} onClick={publish} disabled={sending} />
          <p className="text-xs text-[var(--color-text-secondary)]">
            Students and parents get an in-app notification and see it on their dashboard.
          </p>
        </div>
      ) : announcementsQuery.isPending ? (
        <LoadingBlock />
      ) : announcementsQuery.isError ? (
        <p className="text-sm text-[var(--color-error)]">Could not load announcements.</p>
      ) : (
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
          <DataTable
            data={announcements}
            keyExtractor={row => row.id}
            emptyMessage="No announcements yet."
            columns={[
              {
                key: 'title',
                header: 'Title',
                render: row => <span className="font-medium">{row.title}</span>,
              },
              {
                key: 'audience',
                header: 'Audience',
                render: row => row.classSection,
              },
              {
                key: 'sent',
                header: 'Published',
                render: row => new Date(row.publishedAt).toLocaleString(),
              },
              {
                key: 'status',
                header: 'Status',
                render: () => <Badge label="sent" variant="success" />,
              },
              {
                key: 'actions',
                header: '',
                render: row => (
                  <button
                    type="button"
                    className="text-sm text-[var(--color-primary)] hover:underline"
                    onClick={() => setSelected(row)}
                  >
                    View
                  </button>
                ),
              },
            ]}
          />
        </div>
      )}

      <SideDrawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.title ?? 'Announcement'}
      >
        {selected ? (
          <div className="flex flex-col gap-3 text-sm">
            <p className="text-[var(--color-text-secondary)]">
              {selected.classSection} · {new Date(selected.publishedAt).toLocaleString()}
              {selected.authorName ? ` · ${selected.authorName}` : ''}
            </p>
            <p className="whitespace-pre-wrap text-[var(--color-text)]">{selected.body}</p>
          </div>
        ) : null}
      </SideDrawer>
    </>
  );
}
