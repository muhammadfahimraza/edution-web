import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';

export type HomeworkCardData = {
  id: string;
  title: string;
  classSection: string;
  dueDate: string;
  status: 'draft' | 'published' | 'closed';
  submittedCount: number;
  /** When omitted or 0 with unknown roster size, show count-only label. */
  totalStudents?: number;
};

export type HomeworkCardProps = {
  homework: HomeworkCardData;
  onClick?: () => void;
  className?: string;
};

function statusVariant(status: HomeworkCardData['status']) {
  if (status === 'published') return 'success' as const;
  if (status === 'draft') return 'neutral' as const;
  return 'warning' as const;
}

export function HomeworkCard({ homework, onClick, className }: HomeworkCardProps) {
  const total = homework.totalStudents ?? 0;
  const hasTotal = total > 0;
  const pct = hasTotal
    ? Math.round((homework.submittedCount / total) * 100)
    : 0;

  const submissionLabel = hasTotal
    ? `${homework.submittedCount}/${total} submitted (${pct}%)`
    : `${homework.submittedCount} submitted`;

  const inner = (
    <>
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-[var(--color-text)]">{homework.title}</h3>
        <Badge label={homework.status} variant={statusVariant(homework.status)} />
      </div>
      <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
        {homework.classSection} · Due {homework.dueDate}
      </p>
      <p className="mt-2 text-xs font-medium text-[var(--color-primary)]">
        {submissionLabel}
      </p>
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={cn(
          'w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-left transition-shadow hover:shadow-md',
          className,
        )}>
        {inner}
      </button>
    );
  }

  return (
    <article
      className={cn(
        'rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4',
        className,
      )}>
      {inner}
    </article>
  );
}
