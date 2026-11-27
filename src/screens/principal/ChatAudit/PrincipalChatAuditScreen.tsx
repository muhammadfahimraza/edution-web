'use client';

import { ChatReportView } from '@/screens/shared/reports/ChatReportView';
import { StatCard } from '@/components/admin/StatCard';
import { useChatActivityQuery } from '@/hooks/api/useAnalytics';
import { LoadingBlock } from '@/components/ui/Skeleton';

export function PrincipalChatAuditScreen({ slug }: { slug: string }) {
  const activityQuery = useChatActivityQuery(slug);
  const summary = activityQuery.data;

  return (
    <div className="flex flex-col gap-6">
      <section>
        <h2 className="mb-3 text-lg font-semibold text-[var(--color-text)]">Chat activity</h2>
        <p className="mb-4 text-sm text-[var(--color-text-secondary)]">
          School-wide messaging volume before reviewing flagged content.
        </p>
        {activityQuery.isPending ? (
          <LoadingBlock />
        ) : activityQuery.isError || !summary ? (
          <p className="text-sm text-[var(--color-error)]">Could not load chat activity.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Messages / day"
              value={String(summary.messagesPerDay)}
              trend="up"
            />
            <StatCard
              label="Active channels"
              value={String(summary.activeChannels)}
              trend="neutral"
            />
            <StatCard
              label="Flagged"
              value={`${summary.flaggedPct}%`}
              change={`${summary.pendingFlags} pending`}
              trend="neutral"
            />
            <StatCard
              label="Parent messages"
              value={String(summary.parentMessages)}
              change="Last 7 days"
              trend="up"
            />
          </div>
        )}
      </section>
      <ChatReportView slug={slug} />
    </div>
  );
}
