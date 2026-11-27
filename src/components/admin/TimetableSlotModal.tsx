'use client';

import { FormEvent, useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import type { TimetableCell, TimetableDay } from '@/mocks/schoolAdminG4G12.mock';

export type TimetableSlotModalProps = {
  open: boolean;
  section: string;
  period: number;
  day: TimetableDay;
  timeLabel?: string;
  cell?: TimetableCell;
  teachers: Array<{ id: string; name: string }>;
  busy?: boolean;
  onClose: () => void;
  onSave: (value: { subject: string; room: string; teacherId: string | null }) => void;
  onDelete?: () => void;
};

export function TimetableSlotModal({
  open,
  section,
  period,
  day,
  timeLabel,
  cell,
  teachers,
  busy,
  onClose,
  onSave,
  onDelete,
}: TimetableSlotModalProps) {
  const [subject, setSubject] = useState(cell?.subject ?? '');
  const [teacherId, setTeacherId] = useState(cell?.teacherId ?? '');
  const [room, setRoom] = useState(cell?.room && cell.room !== '—' ? cell.room : '');

  useEffect(() => {
    setSubject(cell?.subject ?? '');
    setTeacherId(cell?.teacherId ?? '');
    setRoom(cell?.room && cell.room !== '—' ? cell.room : '');
  }, [cell, open]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!subject.trim()) return;
    onSave({ subject: subject.trim(), room: room.trim(), teacherId: teacherId || null });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-xl">
        <h2 className="text-lg font-semibold">{cell ? 'Edit period' : 'Add period'}</h2>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          {section} · Period {period} · {day}
          {timeLabel ? ` · ${timeLabel}` : ''}
        </p>
        <div className="mt-4 flex flex-col gap-3">
          <Input label="Subject" value={subject} onChange={e => setSubject(e.target.value)} required />
          <div>
            <label htmlFor="slot-teacher" className="mb-1 block text-sm font-medium text-[var(--color-text)]">
              Teacher
            </label>
            <select
              id="slot-teacher"
              value={teacherId ?? ''}
              onChange={e => setTeacherId(e.target.value)}
              className="min-h-12 w-full rounded-lg border border-[var(--color-border)] bg-white px-4 py-2 text-base">
              <option value="">Unassigned</option>
              {teachers.map(t => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
          <Input label="Room" value={room} onChange={e => setRoom(e.target.value)} />
        </div>
        <div className="mt-5 flex items-center justify-between gap-2">
          {cell && onDelete ? (
            <Button type="button" label="Remove" variant="outline" size="sm" onClick={onDelete} disabled={busy} />
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <Button type="button" label="Cancel" variant="outline" size="sm" onClick={onClose} />
            <Button type="submit" label={busy ? 'Saving…' : 'Save slot'} size="sm" disabled={busy} />
          </div>
        </div>
      </form>
    </div>
  );
}
