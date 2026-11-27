'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import {
  useCheckInFieldVisitMutation,
  useFieldVisitQuery,
} from '@/hooks/api/useField';
import { ApiError } from '@/lib/api/client';
import { LoadingBlock } from '@/components/ui/Skeleton';

/** J2 — School check-in */
export function FieldCheckInScreen({ slug, visitId }: { slug: string; visitId: string }) {
  const { showToast } = useToast();
  const router = useRouter();
  const visitQuery = useFieldVisitQuery(visitId);
  const checkIn = useCheckInFieldVisitMutation(visitId);
  const visit = visitQuery.data;
  const [gpsConfirmed, setGpsConfirmed] = useState(false);
  const [contactMet, setContactMet] = useState(false);

  if (visitQuery.isPending) {
    return <LoadingBlock />;
  }

  if (visitQuery.isError || !visit) {
    return <p className="text-sm text-[var(--color-error)]">Visit not found.</p>;
  }

  const submitCheckIn = () => {
    if (!gpsConfirmed || !contactMet) {
      showToast({
        title: 'Check-in incomplete',
        body: 'Confirm GPS and contact before check-in.',
        variant: 'error',
      });
      return;
    }
    checkIn.mutate(
      { gpsConfirmed, contactMet },
      {
        onSuccess: () => {
          showToast({ title: 'Checked in', body: visit.schoolName });
          router.push(`/s/${slug}/field/visits/${visitId}/classes`);
        },
        onError: err => {
          showToast({
            title: 'Check-in failed',
            body: err instanceof ApiError ? err.message : 'Could not check in',
            variant: 'error',
          });
        },
      },
    );
  };

  return (
    <>
      <header className="mb-4">
        <p className="text-xs font-medium uppercase tracking-wide text-[var(--color-text-secondary)]">
          Check-in
        </p>
        <h1 className="text-xl font-bold">{visit.schoolName}</h1>
        {visit.address ? (
          <p className="text-sm text-[var(--color-text-secondary)]">{visit.address}</p>
        ) : null}
      </header>

      <div className="flex flex-col gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
        <Input label="Scheduled time" value={visit.scheduledTime} readOnly disabled />
        <Input
          label="Contact on site"
          value={visit.contactName ?? '—'}
          readOnly
          disabled
        />
        <label className="flex items-center gap-3 text-sm">
          <input
            type="checkbox"
            checked={gpsConfirmed}
            onChange={e => setGpsConfirmed(e.target.checked)}
            className="size-5"
          />
          I am at the school location (GPS confirmed)
        </label>
        <label className="flex items-center gap-3 text-sm">
          <input
            type="checkbox"
            checked={contactMet}
            onChange={e => setContactMet(e.target.checked)}
            className="size-5"
          />
          Met with {visit.contactName ?? 'school contact'}
        </label>
      </div>

      <Button
        label={checkIn.isPending ? 'Checking in…' : 'Check in & start visit'}
        fullWidth
        className="mt-4"
        onClick={submitCheckIn}
        disabled={checkIn.isPending}
      />
      <Link
        href={`/s/${slug}/field`}
        className="mt-3 block text-center text-sm text-[var(--color-text-secondary)] hover:underline">
        Cancel
      </Link>
    </>
  );
}
