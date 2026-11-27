'use client';

import { useMemo, useState } from 'react';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import {
  useAdminLearnSubjectsQuery,
  useUpsertAdminLearnSubjectMutation,
  useUpsertAdminLearnTopicMutation,
} from '@/hooks/api/useLearn';
import { ApiError } from '@/lib/api/client';
import { cn } from '@/lib/utils';
import { LoadingBlock } from '@/components/ui/Skeleton';

/**
 * F9 — Topic taxonomy: subject → topics (live API)
 */
export function AdminTopicTaxonomyScreen() {
  const { showToast } = useToast();
  const subjectsQuery = useAdminLearnSubjectsQuery();
  const upsertSubject = useUpsertAdminLearnSubjectMutation();
  const upsertTopic = useUpsertAdminLearnTopicMutation();

  const subjects = subjectsQuery.data ?? [];
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const [newSubject, setNewSubject] = useState('');
  const [addingTopicFor, setAddingTopicFor] = useState<string | null>(null);
  const [newTopicName, setNewTopicName] = useState('');

  const expandedIds = useMemo(() => {
    if (expanded.size > 0) return expanded;
    return new Set(subjects.map(s => s.id));
  }, [expanded, subjects]);

  const toggle = (id: string) => {
    setExpanded(prev => {
      const base = prev.size > 0 ? prev : new Set(subjects.map(s => s.id));
      const next = new Set(base);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const addSubject = async () => {
    const name = newSubject.trim();
    if (!name) return;
    const slug = name.toLowerCase().replace(/\s+/g, '-').slice(0, 40);
    try {
      await upsertSubject.mutateAsync({
        slug,
        label: name,
        iconKey: 'bookOpen',
        sortOrder: subjects.length,
        enabled: true,
      });
      setNewSubject('');
      showToast({ title: 'Subject added' });
    } catch (err) {
      showToast({
        title: 'Could not add subject',
        body: err instanceof ApiError ? err.message : 'Try again',
        variant: 'error',
      });
    }
  };

  const addTopic = async (subjectId: string) => {
    const name = newTopicName.trim();
    if (!name) return;
    const slug = name.toLowerCase().replace(/\s+/g, '-').slice(0, 80);
    try {
      await upsertTopic.mutateAsync({
        subjectId,
        slug,
        title: name,
        description: '',
      });
      setNewTopicName('');
      setAddingTopicFor(null);
      showToast({ title: 'Topic added' });
    } catch (err) {
      showToast({
        title: 'Could not add topic',
        body: err instanceof ApiError ? err.message : 'Try again',
        variant: 'error',
      });
    }
  };

  return (
    <>
      <AdminPageHeader
        title="Topic taxonomy"
        subtitle="Subject → topic hierarchy for hosted Learn catalog"
      />

      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end">
        <div className="flex-1">
          <Input
            label="Add subject"
            placeholder="e.g. Chemistry"
            value={newSubject}
            onChange={e => setNewSubject(e.target.value)}
          />
        </div>
        <Button
          label="Add subject"
          onClick={() => void addSubject()}
          className="sm:mb-0 sm:self-end"
          disabled={upsertSubject.isPending}
        />
      </div>

      {subjectsQuery.isLoading ? (
        <LoadingBlock />
      ) : (
        <ul className="flex flex-col gap-3">
          {subjects.map(subject => {
            const isOpen = expandedIds.has(subject.id);
            const topicTotal = subject.topics.reduce(
              (n, t) => n + (t._count?.videos ?? 0),
              0,
            );
            return (
              <li
                key={subject.id}
                className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
                <button
                  type="button"
                  className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left hover:bg-[var(--color-background)]"
                  onClick={() => toggle(subject.id)}
                  aria-expanded={isOpen}>
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        'text-sm transition-transform',
                        isOpen && 'rotate-90',
                      )}
                      aria-hidden>
                      ▸
                    </span>
                    <span className="font-semibold">{subject.label}</span>
                    <Badge
                      label={subject.enabled ? 'on' : 'off'}
                      variant={subject.enabled ? 'success' : 'neutral'}
                    />
                  </div>
                  <span className="text-sm text-[var(--color-text-secondary)]">
                    {subject.topics.length} topics · {topicTotal} videos
                  </span>
                </button>
                {isOpen ? (
                  <div className="border-t border-[var(--color-border)] px-4 py-3">
                    <ul className="space-y-2 text-sm">
                      {subject.topics.map(topic => (
                        <li
                          key={topic.id}
                          className="flex items-center justify-between gap-2">
                          <span>
                            {topic.title}
                            <span className="ml-2 text-[var(--color-text-secondary)]">
                              {topic._count?.videos ?? 0} videos
                            </span>
                          </span>
                        </li>
                      ))}
                    </ul>
                    {addingTopicFor === subject.id ? (
                      <div className="mt-3 flex gap-2">
                        <Input
                          label="Topic title"
                          value={newTopicName}
                          onChange={e => setNewTopicName(e.target.value)}
                        />
                        <Button
                          label="Save"
                          size="sm"
                          onClick={() => void addTopic(subject.id)}
                        />
                        <Button
                          label="Cancel"
                          size="sm"
                          variant="outline"
                          onClick={() => setAddingTopicFor(null)}
                        />
                      </div>
                    ) : (
                      <Button
                        className="mt-3"
                        label="Add topic"
                        size="sm"
                        variant="outline"
                        onClick={() => setAddingTopicFor(subject.id)}
                      />
                    )}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
