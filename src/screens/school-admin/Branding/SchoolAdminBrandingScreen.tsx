'use client';

import { useEffect, useState } from 'react';
import { WhiteLabelPreview } from '@/components/admin/WhiteLabelPreview';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import {
  useSchoolBrandingQuery,
  useUpdateBrandingMutation,
  useUploadLogoMutation,
} from '@/hooks/api/useSchools';
import { ApiError } from '@/lib/api/client';
import { presetBrandColors } from '@/mocks/schoolAdminG1G3.mock';

export type SchoolAdminBrandingScreenProps = {
  slug: string;
};

/** G2 — Branding & white-label */
export function SchoolAdminBrandingScreen({ slug }: SchoolAdminBrandingScreenProps) {
  const { showToast } = useToast();
  const brandingQuery = useSchoolBrandingQuery(slug);
  const updateBranding = useUpdateBrandingMutation(slug);
  const uploadLogo = useUploadLogoMutation(slug);

  const [displayName, setDisplayName] = useState('');
  const [primaryColor, setPrimaryColor] = useState('#2563EB');
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [hasLogo, setHasLogo] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!brandingQuery.data) return;
    setDisplayName(brandingQuery.data.displayName);
    setPrimaryColor(brandingQuery.data.primaryColor);
    setLogoUrl(brandingQuery.data.logoUrl);
    setHasLogo(Boolean(brandingQuery.data.hasLogo || brandingQuery.data.logoUrl));
    setDirty(false);
  }, [brandingQuery.data]);

  const handleLogoUpload = async (file: File) => {
    try {
      const result = await uploadLogo.mutateAsync(file);
      setLogoUrl(result.logoUrl);
      setHasLogo(Boolean(result.hasLogo || result.logoUrl));
      showToast({
        title: 'Logo uploaded',
        body: result.logoUrl
          ? 'Logo is live for this school.'
          : 'Logo stored (mock storage — switch STORAGE_PROVIDER=supabase for preview URLs).',
      });
    } catch (error) {
      showToast({
        title: 'Upload failed',
        body: error instanceof ApiError ? error.message : 'Please try again',
        variant: 'error',
      });
    }
  };

  const save = async () => {
    try {
      await updateBranding.mutateAsync({ displayName, primaryColor });
      setDirty(false);
      showToast({
        title: 'Branding saved',
        body: 'Mobile app and staff portal will use these settings.',
      });
    } catch (error) {
      showToast({
        title: 'Save failed',
        body: error instanceof ApiError ? error.message : 'Please try again',
        variant: 'error',
      });
    }
  };

  return (
    <>
      <AdminPageHeader
        title="Branding & white-label"
        subtitle="Logo, colors, and live preview for mobile + web"
        actions={
          <Button
            label={dirty ? 'Save changes' : 'Saved'}
            size="sm"
            onClick={() => {
              void save();
            }}
            loading={updateBranding.isPending}
            disabled={!dirty || updateBranding.isPending}
          />
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="flex flex-col gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
          <h2 className="text-sm font-semibold">Brand assets</h2>

          <Input
            label="Display name"
            value={displayName}
            onChange={e => {
              setDisplayName(e.target.value);
              setDirty(true);
            }}
          />

          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--color-text)]">School slug</label>
            <p className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-text-secondary)]">
              {slug} · read-only
            </p>
          </div>

          <div>
            <label htmlFor="logo-upload" className="mb-1 block text-sm font-medium text-[var(--color-text)]">
              Logo upload
            </label>
            <input
              id="logo-upload"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={e => {
                const file = e.target.files?.[0];
                if (file) {
                  void handleLogoUpload(file);
                }
              }}
              className="block w-full text-sm text-[var(--color-text-secondary)] file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--color-primary-light)] file:px-3 file:py-2 file:text-sm file:font-semibold file:text-[var(--color-primary-dark)]"
            />
            {logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logoUrl}
                alt="Logo preview"
                className="mt-3 h-16 w-auto max-w-full object-contain"
              />
            ) : hasLogo ? (
              <p className="mt-2 text-xs text-[var(--color-success)]">
                Logo on file (preview URL unavailable in mock storage)
              </p>
            ) : (
              <p className="mt-1 text-xs text-[var(--color-text-secondary)]">PNG, JPG, or WebP · max 2MB</p>
            )}
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-[var(--color-text)]">Primary color</p>
            <div className="flex flex-wrap items-center gap-2">
              {presetBrandColors.map(color => (
                <button
                  key={color}
                  type="button"
                  aria-label={`Select color ${color}`}
                  onClick={() => {
                    setPrimaryColor(color);
                    setDirty(true);
                  }}
                  className="size-8 rounded-full border-2 transition-transform hover:scale-110"
                  style={{
                    backgroundColor: color,
                    borderColor: primaryColor === color ? '#111' : 'transparent',
                  }}
                />
              ))}
              <input
                type="color"
                value={primaryColor}
                onChange={e => {
                  setPrimaryColor(e.target.value);
                  setDirty(true);
                }}
                className="h-8 w-12 cursor-pointer rounded border border-[var(--color-border)]"
                aria-label="Custom primary color"
              />
            </div>
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-sm font-semibold">Live preview</h2>
          <WhiteLabelPreview
            schoolName={displayName || slug}
            primaryColor={primaryColor}
            slug={slug}
            logoUrl={logoUrl ?? undefined}
          />
        </section>
      </div>
    </>
  );
}
