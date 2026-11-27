'use client';

import { useMemo, useState } from 'react';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { TimetableGrid } from '@/components/admin/TimetableGrid';
import { useTimetableSummaryQuery } from '@/hooks/api/useAnalytics';
import type {
  TimetableCell,
  TimetableDay,
  TimetablePeriod,
} from '@/mocks/schoolAdminG4G12.mock';
import { LoadingBlock } from '@/components/ui/Skeleton';

const DAY_MAP: Record<number, TimetableDay> = {
  1: 'Mon',
  2: 'Tue',
  3: 'Wed',
  4: 'Thu',
  5: 'Fri',
};

function toGridPeriods(
  periods: Array<{
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    subject: string;
    room: string | null;
    teacherName: string | null;
  }>,
): TimetablePeriod[] {
  const bySlot = new Map<string, TimetablePeriod>();
  for (const p of periods) {
    const day = DAY_MAP[p.dayOfWeek];
    if (!day) continue;
    const key = `${p.startTime}|${p.endTime}`;
    let row = bySlot.get(key);
    if (!row) {
      row = {
        period: bySlot.size + 1,
        startTime: p.startTime,
        endTime: p.endTime,
        slots: {},
      };
      bySlot.set(key, row);
    }
    const cell: TimetableCell = {
      subject: p.subject,
      teacher: p.teacherName ?? '—',
      room: p.room ?? '—',
    };
    row.slots[day] = cell;
  }
  return Array.from(bySlot.values()).sort((a, b) =>
    a.startTime.localeCompare(b.startTime),
  );
}

export function PrincipalTimetableScreen({ slug }: { slug: string }) {
  const summaryQuery = useTimetableSummaryQuery(slug);
  const sections = summaryQuery.data?.sections ?? [];
  const [sectionId, setSectionId] = useState<string>('');

  const selectedId = sectionId || sections[0]?.id || '';
  const selected = sections.find(s => s.id === selectedId) ?? sections[0];
  const periods = useMemo(
    () => (selected ? toGridPeriods(selected.periods) : []),
    [selected],
  );

  return (
    <>
      <AdminPageHeader
        title="Timetable overview"
        subtitle="Read-only weekly schedule by class section"
      />

      {summaryQuery.isPending ? (
        <LoadingBlock />
      ) : summaryQuery.isError ? (
        <p className="text-sm text-[var(--color-error)]">Could not load timetable.</p>
      ) : sections.length === 0 ? (
        <p className="text-sm text-[var(--color-text-secondary)]">No class sections found.</p>
      ) : (
        <>
          <div className="mb-4 max-w-xs">
            <label
              htmlFor="section-select"
              className="mb-1 block text-sm font-medium text-[var(--color-text)]"
            >
              Class section
            </label>
            <select
              id="section-select"
              value={selectedId}
              onChange={e => setSectionId(e.target.value)}
              className="min-h-12 w-full rounded-lg border border-[var(--color-border)] bg-white px-4 py-2 text-base focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]"
            >
              {sections.map(opt => (
                <option key={opt.id} value={opt.id}>
                  {opt.classSection}
                </option>
              ))}
            </select>
          </div>

          {periods.length === 0 ? (
            <p className="text-sm text-[var(--color-text-secondary)]">
              No periods scheduled for this section.
            </p>
          ) : (
            <TimetableGrid periods={periods} editable={false} />
          )}
          <p className="mt-3 text-xs text-[var(--color-text-secondary)]">
            View only. Contact school admin to edit the timetable.
          </p>
        </>
      )}
    </>
  );
}
