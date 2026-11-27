import { Skeleton, SkeletonLines, SkeletonTableRows } from '@/components/admin/Skeleton';
import { cn } from '@/lib/utils';

export { Skeleton, SkeletonLines, SkeletonTableRows };

/** Generic "this part of the page is loading" block: a heading line plus rows. */
export function LoadingBlock({ rows = 4, className }: { rows?: number; className?: string }) {
  return (
    <div className={cn('flex flex-col gap-3', className)} aria-busy="true" aria-label="Loading">
      <Skeleton className="h-5 w-1/3" />
      <SkeletonTableRows rows={rows} />
    </div>
  );
}

/** Row of KPI-card placeholders. */
export function StatCardsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-busy="true" aria-label="Loading">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
        >
          <Skeleton className="h-3 w-1/2" />
          <Skeleton className="mt-3 h-8 w-2/5" />
          <Skeleton className="mt-3 h-3 w-1/3" />
        </div>
      ))}
    </div>
  );
}

/** Chart-card placeholders. */
export function ChartCardsSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-3" aria-busy="true" aria-label="Loading">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
        >
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="mt-2 h-3 w-1/4" />
          <Skeleton className="mt-5 h-40 w-full rounded-lg" />
        </div>
      ))}
    </div>
  );
}

/** Full dashboard placeholder: KPI cards + charts + two list cards. */
export function DashboardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading dashboard">
      <StatCardsSkeleton />
      <ChartCardsSkeleton />
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
          <Skeleton className="h-4 w-1/3" />
          <SkeletonLines lines={4} className="mt-4" />
        </div>
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
          <Skeleton className="h-4 w-1/3" />
          <SkeletonLines lines={4} className="mt-4" />
        </div>
      </div>
    </div>
  );
}
