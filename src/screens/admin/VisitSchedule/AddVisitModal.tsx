'use client';

import { FormEvent, useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import type { FieldStaffDto } from '@/lib/api/admin-ops';
import type { AdminSchoolRow } from '@/lib/api/admin-schools';

export type AddVisitFormResult = {
  schoolId: string;
  schoolName: string;
  assignedStaffId: string;
  assigneeName: string;
  date: string;
  time: string;
  purpose: string;
};

export type AddVisitModalProps = {
  open: boolean;
  defaultDate?: string;
  schools: AdminSchoolRow[];
  staff: FieldStaffDto[];
  saving?: boolean;
  onClose: () => void;
  onSave: (visit: AddVisitFormResult) => void;
};

type VisitFormState = {
  schoolId: string;
  date: string;
  time: string;
  purpose: string;
  assignedStaffId: string;
};

const emptyForm = (
  defaultDate: string | undefined,
  schools: AdminSchoolRow[],
  staff: FieldStaffDto[],
): VisitFormState => ({
  schoolId: schools[0]?.id ?? '',
  date: defaultDate ?? '',
  time: '10:00',
  purpose: '',
  assignedStaffId: staff[0]?.id ?? '',
});

export function AddVisitModal({
  open,
  defaultDate,
  schools,
  staff,
  saving,
  onClose,
  onSave,
}: AddVisitModalProps) {
  const [form, setForm] = useState(emptyForm(defaultDate, schools, staff));

  useEffect(() => {
    if (open) setForm(emptyForm(defaultDate, schools, staff));
  }, [open, defaultDate, schools, staff]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.date.trim() || !form.purpose.trim() || !form.schoolId || !form.assignedStaffId) {
      return;
    }
    const school = schools.find(s => s.id === form.schoolId);
    const assignee = staff.find(s => s.id === form.assignedStaffId);
    if (!school || !assignee) return;

    onSave({
      schoolId: school.id,
      schoolName: school.name,
      assignedStaffId: assignee.id,
      assigneeName: assignee.name,
      date: form.date,
      time: form.time,
      purpose: form.purpose.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-visit-title"
      onClick={onClose}>
      <form
        onSubmit={handleSubmit}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl border border-[var(--color-border)] bg-white p-6 shadow-2xl">
        <h2 id="add-visit-title" className="text-lg font-semibold text-[var(--color-text)]">
          Schedule a field visit
        </h2>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Assign an assessor and purpose for the school visit.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1 sm:col-span-2">
            <label htmlFor="visit-school" className="text-sm font-medium text-[var(--color-text)]">
              School
            </label>
            <select
              id="visit-school"
              value={form.schoolId}
              onChange={e => setForm(f => ({ ...f, schoolId: e.target.value }))}
              className="min-h-12 w-full rounded-lg border border-[var(--color-border)] bg-white px-4 py-2 text-base text-[var(--color-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]">
              {schools.length === 0 ? (
                <option value="">No schools</option>
              ) : (
                schools.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))
              )}
            </select>
          </div>

          <Input
            label="Date"
            type="date"
            required
            value={form.date}
            onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
          />
          <Input
            label="Time"
            type="time"
            required
            value={form.time}
            onChange={e => setForm(f => ({ ...f, time: e.target.value }))}
          />

          <div className="flex flex-col gap-1 sm:col-span-2">
            <label
              htmlFor="visit-assignee"
              className="text-sm font-medium text-[var(--color-text)]">
              Field assessor
            </label>
            <select
              id="visit-assignee"
              value={form.assignedStaffId}
              onChange={e => setForm(f => ({ ...f, assignedStaffId: e.target.value }))}
              className="min-h-12 w-full rounded-lg border border-[var(--color-border)] bg-white px-4 py-2 text-base text-[var(--color-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]">
              {staff.length === 0 ? (
                <option value="">No field staff</option>
              ) : (
                staff.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="sm:col-span-2">
            <Input
              label="Purpose"
              placeholder="e.g. Principal training, onboarding kickoff"
              required
              value={form.purpose}
              onChange={e => setForm(f => ({ ...f, purpose: e.target.value }))}
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <Button type="button" label="Cancel" variant="outline" size="sm" onClick={onClose} />
          <Button
            type="submit"
            label={saving ? 'Saving…' : 'Add visit'}
            size="sm"
            disabled={saving || schools.length === 0 || staff.length === 0}
          />
        </div>
      </form>
    </div>
  );
}
