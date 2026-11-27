'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { StepIndicator } from '@/components/admin/StepIndicator';
import { WhiteLabelPreview } from '@/components/admin/WhiteLabelPreview';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { Button } from '@/components/ui/Button';
import { AppIcon } from '@/components/ui/AppIcon';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import {
  useCreateSchoolMutation,
  useSlugAvailabilityQuery,
} from '@/hooks/api/useAdminSchools';
import { slugifySchoolName } from '@/lib/api/admin-schools';
import { ApiError } from '@/lib/api/client';

const WIZARD_STEPS = [
  { id: 'info', label: 'School info' },
  { id: 'slug', label: 'URL slug' },
  { id: 'branding', label: 'Branding' },
] as const;

type WizardStepId = (typeof WIZARD_STEPS)[number]['id'];

const DEFAULT_PRIMARY = '#2563EB';

/**
 * F3 — School onboarding: info → slug → branding → provision
 * Seat rate / seat limit are negotiated with platform admin (defaults applied).
 */
export function AdminSchoolOnboardingScreen() {
  const { showToast } = useToast();
  const router = useRouter();
  const [step, setStep] = useState<WizardStepId>('info');
  const [schoolName, setSchoolName] = useState('');
  const [country, setCountry] = useState('Pakistan');
  const [contactEmail, setContactEmail] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [primaryColor, setPrimaryColor] = useState(DEFAULT_PRIMARY);
  /** Stable across retries of the same submit; regenerated for each new create attempt. */
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());

  const slugQuery = useSlugAvailabilityQuery(slug, step === 'slug' || step === 'branding');
  const createSchool = useCreateSchoolMutation();

  useEffect(() => {
    if (!slugTouched && schoolName) {
      setSlug(slugifySchoolName(schoolName));
    }
  }, [schoolName, slugTouched]);

  const slugOk = Boolean(slugQuery.data?.available);
  const slugCheckFailed = slugQuery.isError;
  const stepIndex = WIZARD_STEPS.findIndex(s => s.id === step);

  const goNext = () => {
    const next = WIZARD_STEPS[stepIndex + 1];
    if (next) {
      setStep(next.id);
    }
  };

  const goBack = () => {
    const prev = WIZARD_STEPS[stepIndex - 1];
    if (prev) {
      setStep(prev.id);
    }
  };

  const validateStep = (): string | undefined => {
    if (step === 'info') {
      if (!schoolName.trim()) return 'School name is required';
      if (!contactEmail.includes('@')) return 'Valid contact email is required';
      return undefined;
    }
    if (step === 'slug') {
      if (!slug.trim()) return 'Slug is required';
      if (slugQuery.isFetching) return 'Checking slug availability…';
      if (slugCheckFailed) return 'Could not check slug availability. Try again.';
      if (!slugOk) {
        return slugQuery.data?.reason === 'invalid'
          ? 'Use lowercase letters, numbers, and hyphens'
          : 'This slug is already taken';
      }
      return undefined;
    }
    return undefined;
  };

  const handleContinue = async (e: FormEvent) => {
    e.preventDefault();
    const err = validateStep();
    if (err) {
      showToast({ title: 'Validation error', body: err, variant: 'error' });
      return;
    }
    if (step === 'branding') {
      try {
        const result = await createSchool.mutateAsync({
          name: schoolName.trim(),
          country: country.trim() || undefined,
          contactEmail: contactEmail.trim(),
          slug,
          branding: {
            primaryColor,
            displayName: schoolName.trim(),
          },
          idempotencyKey: `onboard-${idempotencyKey}`,
        });
        showToast({
          title: 'School created',
          body: `${result.school.name} · /s/${result.school.slug} · admin ${result.initialAdmin.email} / ${result.initialAdmin.temporaryPassword}`,
        });
        setIdempotencyKey(crypto.randomUUID());
        router.push(`/s/${result.school.slug}/admin`);
      } catch (error) {
        // Keep the same key on failure so a retry does not create a duplicate school.
        showToast({
          title: 'Could not create school',
          body: error instanceof ApiError ? error.message : 'Please try again',
          variant: 'error',
        });
      }
      return;
    }
    goNext();
  };

  const slugError = useMemo(() => {
    if (!slug || slugQuery.isFetching) return undefined;
    if (slugQuery.isError) return 'Could not check availability — retry in a moment';
    if (slugQuery.data && !slugQuery.data.available) {
      return slugQuery.data.reason === 'invalid'
        ? 'Use lowercase letters, numbers, and hyphens'
        : 'Slug already in use';
    }
    return undefined;
  }, [slug, slugQuery.data, slugQuery.isFetching, slugQuery.isError]);

  return (
    <>
      <AdminPageHeader
        title="Add school"
        subtitle="Provision a new school tenant · billing is PKR/seat (negotiated with admin)"
        actions={
          <Link href="/admin/schools">
            <Button label="Cancel" variant="outline" size="sm" />
          </Link>
        }
      />

      <StepIndicator steps={[...WIZARD_STEPS]} currentStep={step} />

      <form
        onSubmit={e => {
          void handleContinue(e);
        }}
        className="mt-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
        {step === 'info' ? (
          <div className="mx-auto max-w-lg flex flex-col gap-4">
            <Input
              label="School name"
              value={schoolName}
              onChange={e => setSchoolName(e.target.value)}
              placeholder="e.g. Green Valley International"
              required
            />
            <Input
              label="Country"
              value={country}
              onChange={e => setCountry(e.target.value)}
            />
            <Input
              label="Primary contact email"
              type="email"
              value={contactEmail}
              onChange={e => setContactEmail(e.target.value)}
              placeholder="principal@school.edu.pk"
              hint="Invitation email sent after provisioning."
            />
          </div>
        ) : null}

        {step === 'slug' ? (
          <div className="mx-auto max-w-lg flex flex-col gap-4">
            <Input
              label="URL slug"
              value={slug}
              onChange={e => {
                setSlugTouched(true);
                setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''));
              }}
              hint={`Staff portal: edustation.pk/s/${slug || 'your-school'}/admin`}
              error={slugError}
            />
            {slug && slugOk ? (
              <p className="flex items-center gap-2 text-sm text-[var(--color-success)]">
                <AppIcon name="check" size={16} />
                Slug is available
              </p>
            ) : null}
            <button
              type="button"
              className="text-left text-sm text-[var(--color-primary)] hover:underline"
              onClick={() => {
                setSlugTouched(false);
                setSlug(slugifySchoolName(schoolName));
              }}>
              Regenerate from school name
            </button>
          </div>
        ) : null}

        {step === 'branding' ? (
          <div className="flex flex-col gap-6">
            <div className="mx-auto max-w-xs w-full">
              <label className="text-sm font-medium text-[var(--color-text)]">
                Primary brand color
              </label>
              <div className="mt-2 flex items-center gap-3">
                <input
                  type="color"
                  value={primaryColor}
                  onChange={e => setPrimaryColor(e.target.value)}
                  className="size-12 cursor-pointer rounded-lg border border-[var(--color-border)]"
                />
                <Input
                  value={primaryColor}
                  onChange={e => setPrimaryColor(e.target.value)}
                  placeholder="#2563EB"
                />
              </div>
            </div>
            <WhiteLabelPreview
              schoolName={schoolName || 'Your School'}
              primaryColor={primaryColor}
              slug={slug}
            />
          </div>
        ) : null}

        <div className="mt-8 flex justify-between border-t border-[var(--color-border)] pt-6">
          <Button
            type="button"
            label="Back"
            variant="ghost"
            disabled={stepIndex === 0}
            onClick={goBack}
          />
          <Button
            type="submit"
            label={step === 'branding' ? 'Create school' : 'Continue'}
            loading={createSchool.isPending}
          />
        </div>
      </form>
    </>
  );
}
