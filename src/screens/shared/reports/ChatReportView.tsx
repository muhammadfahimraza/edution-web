'use client';

import { DataTable } from '@/components/admin/DataTable';
import { ReportLayout } from '@/components/analytics/ReportLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import {
  useChatReportsQuery,
  useUpdateChatReportMutation,
} from '@/hooks/api/useChat';
import { ApiError } from '@/lib/api/client';
import { LoadingBlock } from '@/components/ui/Skeleton';

export function ChatReportView({ slug }: { slug: string }) {
  const { showToast } = useToast();
  const reportsQuery = useChatReportsQuery(slug);
  const updateMutation = useUpdateChatReportMutation(slug);

  const kpis = reportsQuery.data?.kpis ?? [];
  const rows = reportsQuery.data?.rows ?? [];

  const markStatus = async (
    reportId: string,
    status: 'reviewed' | 'action_taken',
  ) => {
    try {
      await updateMutation.mutateAsync({ reportId, status });
      showToast({ title: 'Report updated', body: `Marked as ${status.replace('_', ' ')}` });
    } catch (err) {
      showToast({
        title: 'Could not update report',
        body: err instanceof ApiError ? err.message : 'Try again',
        variant: 'error',
      });
    }
  };

  return (
    <ReportLayout
      title="Chat audit"
      subtitle="Flagged messages summary"
      kpis={kpis}
      toolbarOptions={{ showClass: false }}>
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
        {reportsQuery.isLoading ? (
          <LoadingBlock />
        ) : rows.length === 0 ? (
          <p className="p-4 text-sm text-[var(--color-text-secondary)]">
            No flagged messages yet. Reports and auto-moderation flags appear here.
          </p>
        ) : (
          <DataTable
            data={rows}
            keyExtractor={row => row.id}
            columns={[
              { key: 'channel', header: 'Channel', render: row => row.channel },
              { key: 'sender', header: 'Sender', render: row => row.sender },
              {
                key: 'reason',
                header: 'Reason',
                render: row => (
                  <span>
                    {row.reason}
                    {row.source === 'auto' ? ' (auto)' : ''}
                  </span>
                ),
              },
              { key: 'when', header: 'Flagged', render: row => row.flaggedAt },
              {
                key: 'status',
                header: 'Status',
                render: row => (
                  <Badge
                    label={row.status}
                    variant={row.status === 'pending' ? 'warning' : 'neutral'}
                  />
                ),
              },
              {
                key: 'actions',
                header: '',
                render: row =>
                  row.status === 'pending' ? (
                    <div className="flex gap-2">
                      <Button
                        label="Reviewed"
                        size="sm"
                        variant="secondary"
                        onClick={() => void markStatus(row.id, 'reviewed')}
                      />
                      <Button
                        label="Action taken"
                        size="sm"
                        onClick={() => void markStatus(row.id, 'action_taken')}
                      />
                    </div>
                  ) : null,
              },
            ]}
          />
        )}
      </div>
    </ReportLayout>
  );
}
