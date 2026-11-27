'use client';

import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import { TimetableGrid } from '@/components/admin/TimetableGrid';
import { TimetableSlotModal } from '@/components/admin/TimetableSlotModal';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import { useTimetableSummaryQuery } from '@/hooks/api/useAnalytics';
import {
  deleteTimetableSlot,
  listTimetableTeachers,
  saveTimetableSlot,
} from '@/lib/api/analytics';
import { queryKeys } from '@/lib/query/keys';
import {
  type TimetableCell,
  type TimetableDay,
  type TimetablePeriod,
} from '@/mocks/schoolAdminG4G12.mock';
import { LoadingBlock } from '@/components/ui/Skeleton';

const DAY_NUM: Record<TimetableDay, number> = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5 };
const DAY_NAME: Record<number, TimetableDay> = { 1: 'Mon', 2: 'Tue', 3: 'Wed', 4: 'Thu', 5: 'Fri' };

type Row = { id: string; dayOfWeek: number; startTime: string; endTime: string; subject: string; room: string | null; teacherId?: string | null; teacherName: string | null };

function buildGrid(rows: Row[], extraSlots: Array<{ startTime: string; endTime: string }>): TimetablePeriod[] {
  const bySlot = new Map<string, TimetablePeriod>();
  const ensure = (startTime: string, endTime: string) => {
    const key = `${startTime}|${endTime}`;
    if (!bySlot.has(key)) bySlot.set(key, { period: 0, startTime, endTime, slots: {} });
    return bySlot.get(key)!;
  };
  for (const p of rows) {
    const day = DAY_NAME[p.dayOfWeek];
    if (!day) continue;
    ensure(p.startTime, p.endTime).slots[day] = {
      id: p.id,
      subject: p.subject,
      teacher: p.teacherName ?? '—',
      teacherId: p.teacherId ?? null,
      room: p.room ?? '—',
    };
  }
  for (const e of extraSlots) ensure(e.startTime, e.endTime);
  return [...bySlot.values()]
    .sort((a, b) => a.startTime.localeCompare(b.startTime))
    .map((r, i) => ({ ...r, period: i + 1 }));
}

/** G10 — Timetable editor (live; saves to the school's timetable). */
export function SchoolAdminTimetableScreen() {
  const { slug } = useParams<{ slug: string }>();
  const { showToast } = useToast();
  const qc = useQueryClient();
  const summary = useTimetableSummaryQuery(slug);
  const teachersQuery = useQuery({
    queryKey: [...queryKeys.analytics.timetable(slug), 'teachers'],
    queryFn: () => listTimetableTeachers(slug),
    enabled: Boolean(slug),
  });
  const sections = summary.data?.sections ?? [];
  const [sectionId, setSectionId] = useState('');
  const selected = sections.find(s => s.id === sectionId) ?? sections[0];
  const [extra, setExtra] = useState<Record<string, Array<{ startTime: string; endTime: string }>>>({});
  const [newStart, setNewStart] = useState('');
  const [newEnd, setNewEnd] = useState('');
  const [edit, setEdit] = useState<{ period: TimetablePeriod; day: TimetableDay; cell?: TimetableCell } | null>(null);

  const grid = useMemo(
    () => (selected ? buildGrid(selected.periods as Row[], extra[selected.id] ?? []) : []),
    [selected, extra],
  );

  const refresh = () => qc.invalidateQueries({ queryKey: queryKeys.analytics.timetable(slug) });

  const save = useMutation({
    mutationFn: (v: { subject: string; room: string; teacherId: string | null }) =>
      saveTimetableSlot(slug, {
        classSectionId: selected!.id,
        dayOfWeek: DAY_NUM[edit!.day],
        startTime: edit!.period.startTime,
        endTime: edit!.period.endTime,
        subject: v.subject,
        room: v.room || null,
        teacherStaffUserId: v.teacherId,
      }),
    onSuccess: () => {
      showToast({ title: 'Slot saved', body: 'Visible to teachers, students and parents.', variant: 'success' });
      setEdit(null);
      refresh();
    },
    onError: () => showToast({ title: 'Could not save slot', variant: 'error' }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteTimetableSlot(slug, id),
    onSuccess: () => {
      showToast({ title: 'Period removed', variant: 'success' });
      setEdit(null);
      refresh();
    },
    onError: () => showToast({ title: 'Could not remove period', variant: 'error' }),
  });

  const addRow = () => {
    if (!selected || !/^\d{2}:\d{2}$/.test(newStart) || !/^\d{2}:\d{2}$/.test(newEnd) || newEnd <= newStart) {
      showToast({ title: 'Enter a valid start and end time (HH:MM)', variant: 'error' });
      return;
    }
    setExtra(prev => ({
      ...prev,
      [selected.id]: [...(prev[selected.id] ?? []), { startTime: newStart, endTime: newEnd }],
    }));
    setNewStart('');
    setNewEnd('');
  };

  return (
    <>
      <AdminPageHeader
        title="Timetable editor"
        subtitle="Weekly grid by class section — changes save instantly"
      />

      {summary.isPending ? (
        <LoadingBlock />
      ) : summary.isError ? (
        <p className="text-sm text-[var(--color-error)]">Could not load timetable.</p>
      ) : sections.length === 0 ? (
        <p className="text-sm text-[var(--color-text-secondary)]">No class sections found.</p>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap gap-2">
            {sections.map(s => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSectionId(s.id)}
                className={
                  selected?.id === s.id
                    ? 'rounded-full bg-[var(--color-primary)] px-4 py-1.5 text-sm font-semibold text-white'
                    : 'rounded-full border border-[var(--color-border)] bg-white px-4 py-1.5 text-sm font-medium text-[var(--color-text-secondary)]'
                }>
                {s.classSection}
              </button>
            ))}
          </div>

          {grid.length === 0 ? (
            <p className="mb-4 text-sm text-[var(--color-text-secondary)]">
              No periods yet — add a time slot below, then click a day to fill it.
            </p>
          ) : (
            <TimetableGrid
              periods={grid}
              editable
              onCellClick={(periodNo, day, cell) => {
                const period = grid.find(p => p.period === periodNo);
                if (period) setEdit({ period, day, cell });
              }}
            />
          )}

          <div className="mt-4 flex flex-wrap items-end gap-3">
            <div className="w-32">
              <Input label="New start" placeholder="13:00" value={newStart} onChange={e => setNewStart(e.target.value)} />
            </div>
            <div className="w-32">
              <Input label="New end" placeholder="13:45" value={newEnd} onChange={e => setNewEnd(e.target.value)} />
            </div>
            <Button label="Add time slot" size="sm" variant="outline" onClick={addRow} />
          </div>
        </>
      )}

      {edit && selected ? (
        <TimetableSlotModal
          open
          section={selected.classSection}
          period={edit.period.period}
          day={edit.day}
          timeLabel={`${edit.period.startTime}–${edit.period.endTime}`}
          cell={edit.cell}
          teachers={teachersQuery.data?.teachers ?? []}
          busy={save.isPending || remove.isPending}
          onClose={() => setEdit(null)}
          onSave={v => save.mutate(v)}
          onDelete={edit.cell?.id ? () => remove.mutate(edit.cell!.id!) : undefined}
        />
      ) : null}
    </>
  );
}
