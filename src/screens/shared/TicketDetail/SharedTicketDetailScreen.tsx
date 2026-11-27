'use client';

import { useParams } from 'next/navigation';
import { useState } from 'react';
import { TicketThread } from '@/components/shared/TicketThread';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Textarea';
import { useToast } from '@/components/ui/Toast';
import { useAuthSession } from '@/hooks/api/useAuth';
import {
  useAdminTicketQuery,
  useEscalateSchoolTicketMutation,
  useReplyAdminTicketMutation,
  useReplySchoolTicketMutation,
  useSchoolTicketQuery,
} from '@/hooks/api/useTickets';
import { LoadingBlock } from '@/components/ui/Skeleton';

function statusVariant(s: string) {
  if (s === 'escalated') return 'error' as const;
  if (s === 'resolved') return 'success' as const;
  if (s === 'in_progress') return 'accent' as const;
  return 'warning' as const;
}

function formatCreated(iso: string) {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

/** K1 — Ticket detail (school side; platform admin uses admin APIs for escalated) */
export function SharedTicketDetailScreen({ ticketId }: { ticketId: string }) {
  const params = useParams();
  const slug = typeof params.slug === 'string' ? params.slug : '';
  const session = useAuthSession();
  const isPlatform = session.data?.typ === 'platform_admin';
  const { showToast } = useToast();

  const schoolQuery = useSchoolTicketQuery(slug, ticketId);
  const adminQuery = useAdminTicketQuery(ticketId, isPlatform);
  const ticketQuery = isPlatform ? adminQuery : schoolQuery;

  const replySchool = useReplySchoolTicketMutation(slug, ticketId);
  const replyAdmin = useReplyAdminTicketMutation(ticketId);
  const escalateMutation = useEscalateSchoolTicketMutation(slug, ticketId);
  const replyMutation = isPlatform ? replyAdmin : replySchool;
  const [reply, setReply] = useState('');

  const ticket = ticketQuery.data;

  if (ticketQuery.isPending) {
    return <LoadingBlock />;
  }

  if (!ticket) {
    return <p className="text-sm text-[var(--color-error)]">Ticket not found.</p>;
  }

  const sendReply = () => {
    if (!reply.trim() || replyMutation.isPending) return;
    replyMutation.mutate(reply.trim(), {
      onSuccess: () => {
        showToast({ title: 'Reply sent', body: 'Your message was added to the ticket thread.' });
        setReply('');
      },
      onError: () => {
        showToast({ title: 'Reply failed', body: 'Could not send reply. Try again.' });
      },
    });
  };

  const handleEscalate = () => {
    if (escalateMutation.isPending || isPlatform) return;
    escalateMutation.mutate(undefined, {
      onSuccess: () => {
        showToast({
          title: 'Ticket escalated',
          body: 'Edu Station platform support will follow up.',
        });
      },
      onError: () => {
        showToast({ title: 'Escalate failed', body: 'Could not escalate this ticket.' });
      },
    });
  };

  const threadMessages = ticket.messages.map(m => ({
    id: m.id,
    author: m.authorName || m.author,
    role: m.role,
    body: m.body,
    sentAt: formatCreated(m.sentAt),
  }));

  return (
    <>
      <AdminPageHeader
        title={ticket.subject}
        subtitle={`${ticket.category} · ${ticket.requester}`}
        actions={<Badge label={ticket.status.replace('_', ' ')} variant={statusVariant(ticket.status)} />}
      />

      {ticket.escalated ? (
        <p className="mb-4 rounded-lg border border-[var(--color-error)]/40 bg-[var(--color-error)]/10 px-4 py-3 text-sm font-medium text-[var(--color-error)]">
          Escalated to Edu Station support
        </p>
      ) : null}

      <dl className="mb-6 grid gap-2 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-[var(--color-text-secondary)]">Created</dt>
          <dd>{formatCreated(ticket.createdAt)}</dd>
        </div>
        <div>
          <dt className="text-[var(--color-text-secondary)]">Priority</dt>
          <dd className="capitalize">{ticket.priority}</dd>
        </div>
      </dl>

      <TicketThread messages={threadMessages} className="mb-6" />

      {ticket.status !== 'resolved' ? (
        <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <Textarea
            label="Reply"
            value={reply}
            onChange={e => setReply(e.target.value)}
            rows={3}
            placeholder="Write a reply to the requester…"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              label="Send reply"
              size="sm"
              onClick={sendReply}
              disabled={!reply.trim() || replyMutation.isPending}
            />
            {!ticket.escalated && !isPlatform ? (
              <Button
                label="Escalate to platform"
                size="sm"
                variant="outline"
                onClick={handleEscalate}
                disabled={escalateMutation.isPending}
              />
            ) : null}
          </div>
        </section>
      ) : null}
    </>
  );
}
