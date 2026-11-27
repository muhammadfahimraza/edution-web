'use client';

import { useEffect, useMemo, useState } from 'react';
import { DataTable } from '@/components/admin/DataTable';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { AppIcon } from '@/components/ui/AppIcon';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import {
  useAcademicYearsQuery,
  useCreateAcademicTermMutation,
  useCreateAcademicYearMutation,
  useDeleteAcademicTermMutation,
  useSetCurrentYearMutation,
} from '@/hooks/api/useSchools';
import { ApiError } from '@/lib/api/client';
import type { AcademicYearStatus } from '@/lib/api/schools';

function yearStatusVariant(status: AcademicYearStatus) {
  if (status === 'current') return 'success' as const;
  if (status === 'upcoming') return 'accent' as const;
  return 'neutral' as const;
}

function formatDisplayDate(iso: string) {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function nextYearDefaults() {
  const now = new Date();
  const startYear = now.getUTCMonth() >= 7 ? now.getUTCFullYear() + 1 : now.getUTCFullYear();
  return {
    label: `${startYear}–${startYear + 1}`,
    startDate: `${startYear}-08-01`,
    endDate: `${startYear + 1}-07-31`,
  };
}

export type SchoolAdminAcademicYearsScreenProps = {
  slug: string;
};

/** G3 — Academic years / terms */
export function SchoolAdminAcademicYearsScreen({
  slug,
}: SchoolAdminAcademicYearsScreenProps) {
  const { showToast } = useToast();
  const yearsQuery = useAcademicYearsQuery(slug);
  const createYear = useCreateAcademicYearMutation(slug);
  const createTerm = useCreateAcademicTermMutation(slug);
  const deleteTerm = useDeleteAcademicTermMutation(slug);
  const setCurrentYear = useSetCurrentYearMutation(slug);

  const years = yearsQuery.data?.years ?? [];
  const [selectedYearId, setSelectedYearId] = useState<string>('');
  const [termFormOpen, setTermFormOpen] = useState(false);
  const [termName, setTermName] = useState('');
  const [termStart, setTermStart] = useState('');
  const [termEnd, setTermEnd] = useState('');
  const [termToDelete, setTermToDelete] = useState<{
    id: string;
    name: string;
  } | null>(null);

  useEffect(() => {
    if (!selectedYearId && years.length > 0) {
      const current = years.find(y => y.status === 'current');
      setSelectedYearId(current?.id ?? years[0].id);
    }
  }, [years, selectedYearId]);

  const selectedYear = years.find(y => y.id === selectedYearId);
  const yearTerms = useMemo(
    () => selectedYear?.terms ?? [],
    [selectedYear],
  );

  const openTermForm = () => {
    if (!selectedYear) {
      showToast({
        title: 'Select a year',
        body: 'Choose an academic year before adding a term.',
        variant: 'error',
      });
      return;
    }
    setTermName('');
    setTermStart(selectedYear.startDate);
    setTermEnd(selectedYear.endDate);
    setTermFormOpen(true);
  };

  const handleAddYear = async () => {
    try {
      const defaults = nextYearDefaults();
      const result = await createYear.mutateAsync(defaults);
      setSelectedYearId(result.year.id);
      showToast({ title: 'Academic year added', body: result.year.label });
    } catch (error) {
      showToast({
        title: 'Could not add year',
        body: error instanceof ApiError ? error.message : 'Please try again',
        variant: 'error',
      });
    }
  };

  const handleSaveTerm = async () => {
    if (!selectedYear) return;
    if (!termName.trim()) {
      showToast({ title: 'Term name required', variant: 'error' });
      return;
    }
    if (!termStart || !termEnd) {
      showToast({ title: 'Start and end dates are required', variant: 'error' });
      return;
    }
    if (termEnd < termStart) {
      showToast({
        title: 'Invalid dates',
        body: 'End date must be on or after start date.',
        variant: 'error',
      });
      return;
    }

    try {
      const result = await createTerm.mutateAsync({
        yearId: selectedYear.id,
        name: termName.trim(),
        startDate: termStart,
        endDate: termEnd,
      });
      setTermFormOpen(false);
      showToast({
        title: 'Term added',
        body: result.term.isCurrent
          ? `${result.term.name} · marked current (start date reached)`
          : result.term.name,
      });
    } catch (error) {
      showToast({
        title: 'Could not add term',
        body: error instanceof ApiError ? error.message : 'Please try again',
        variant: 'error',
      });
    }
  };

  const handleConfirmDeleteTerm = async () => {
    if (!termToDelete) return;
    try {
      await deleteTerm.mutateAsync(termToDelete.id);
      showToast({ title: 'Term deleted', body: termToDelete.name });
      setTermToDelete(null);
    } catch (error) {
      showToast({
        title: 'Could not delete term',
        body: error instanceof ApiError ? error.message : 'Please try again',
        variant: 'error',
      });
    }
  };

  return (
    <>
      <AdminPageHeader
        title="Academic years & terms"
        subtitle="Define school calendar periods for homework, timetables, and reports"
        actions={
          <Button
            label="Add year"
            size="sm"
            loading={createYear.isPending}
            onClick={() => {
              void handleAddYear();
            }}
          />
        }
      />

      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
        <DataTable
          data={years}
          keyExtractor={row => row.id}
          emptyMessage={yearsQuery.isLoading ? 'Loading…' : 'No academic years.'}
          columns={[
            {
              key: 'label',
              header: 'Year',
              render: row => (
                <button
                  type="button"
                  className="text-left font-medium text-[var(--color-primary)] hover:underline"
                  onClick={() => setSelectedYearId(row.id)}>
                  {row.label}
                </button>
              ),
            },
            {
              key: 'dates',
              header: 'Dates',
              render: row =>
                `${formatDisplayDate(row.startDate)} – ${formatDisplayDate(row.endDate)}`,
            },
            {
              key: 'status',
              header: 'Status',
              render: row => <Badge label={row.status} variant={yearStatusVariant(row.status)} />,
            },
            {
              key: 'terms',
              header: 'Terms',
              render: row => row.terms?.length ?? 0,
            },
            {
              key: 'actions',
              header: '',
              render: row =>
                row.status !== 'current' ? (
                  <button
                    type="button"
                    className="text-sm text-[var(--color-primary)] hover:underline"
                    onClick={() => {
                      void setCurrentYear.mutateAsync(row.id).then(() => {
                        setSelectedYearId(row.id);
                        showToast({ title: 'Current year updated', body: row.label });
                      }).catch(error => {
                        showToast({
                          title: 'Update failed',
                          body:
                            error instanceof ApiError ? error.message : 'Please try again',
                          variant: 'error',
                        });
                      });
                    }}>
                    Set current
                  </button>
                ) : (
                  <span className="text-xs text-[var(--color-text-secondary)]">Active</span>
                ),
            },
          ]}
        />
      </div>

      <section className="mt-8">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold">Terms — {selectedYear?.label ?? 'Select a year'}</h2>
            <p className="text-sm text-[var(--color-text-secondary)]">
              Add 2 terms, Fall/Spring/Summer, or any structure you use. Current term switches
              automatically when a term’s start date is reached.
            </p>
          </div>
          <Button
            label="Add term"
            size="sm"
            variant="outline"
            onClick={openTermForm}
          />
        </div>

        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
          <DataTable
            data={yearTerms}
            keyExtractor={row => row.id}
            emptyMessage="No terms yet. Click Add term to create one."
            columns={[
              { key: 'name', header: 'Term', render: row => <span className="font-medium">{row.name}</span> },
              {
                key: 'dates',
                header: 'Dates',
                render: row =>
                  `${formatDisplayDate(row.startDate)} – ${formatDisplayDate(row.endDate)}`,
              },
              {
                key: 'current',
                header: 'Current',
                render: row =>
                  row.isCurrent ? (
                    <Badge label="Current" variant="success" />
                  ) : (
                    <span className="text-xs text-[var(--color-text-secondary)]">
                      Starts {formatDisplayDate(row.startDate)}
                    </span>
                  ),
              },
              {
                key: 'actions',
                header: '',
                render: row => (
                  <button
                    type="button"
                    aria-label={`Delete term ${row.name}`}
                    title="Delete term"
                    className="inline-flex rounded-md p-1.5 text-[var(--color-error)] hover:bg-[var(--color-error)]/10 disabled:opacity-50"
                    disabled={deleteTerm.isPending}
                    onClick={() => setTermToDelete({ id: row.id, name: row.name })}>
                    <AppIcon name="trash" size={16} />
                  </button>
                ),
              },
            ]}
          />
        </div>
      </section>

      {termFormOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-lg">
            <h2 className="text-lg font-semibold">Add term</h2>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
              {selectedYear?.label ?? 'Selected year'}
            </p>
            <div className="mt-4 flex flex-col gap-3">
              <Input
                label="Term name"
                placeholder="e.g. Fall, Term 1, Spring"
                value={termName}
                onChange={e => setTermName(e.target.value)}
              />
              <Input
                label="Start date"
                type="date"
                value={termStart}
                onChange={e => setTermStart(e.target.value)}
              />
              <Input
                label="End date"
                type="date"
                value={termEnd}
                onChange={e => setTermEnd(e.target.value)}
              />
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <Button
                label="Cancel"
                variant="ghost"
                size="sm"
                onClick={() => setTermFormOpen(false)}
              />
              <Button
                label="Save term"
                size="sm"
                loading={createTerm.isPending}
                onClick={() => {
                  void handleSaveTerm();
                }}
              />
            </div>
          </div>
        </div>
      ) : null}

      {termToDelete ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-term-title"
          onClick={() => {
            if (!deleteTerm.isPending) setTermToDelete(null);
          }}>
          <div
            className="w-full max-w-lg rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-center shadow-2xl"
            onClick={e => e.stopPropagation()}>
            <div className="mx-auto flex size-11 items-center justify-center rounded-full bg-[var(--color-error)]/10 text-[var(--color-error)]">
              <AppIcon name="trash" size={20} />
            </div>
            <h2
              id="delete-term-title"
              className="mt-4 text-lg font-semibold text-[var(--color-text)]">
              Delete term?
            </h2>
            <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
              “{termToDelete.name}” will be permanently removed. This cannot be
              undone.
            </p>
            <div className="mt-6 flex justify-center gap-2">
              <Button
                label="Cancel"
                variant="ghost"
                size="sm"
                disabled={deleteTerm.isPending}
                onClick={() => setTermToDelete(null)}
              />
              <Button
                label="Delete term"
                size="sm"
                loading={deleteTerm.isPending}
                className="!bg-[var(--color-error)] !text-white hover:!opacity-90"
                onClick={() => {
                  void handleConfirmDeleteTerm();
                }}
              />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
