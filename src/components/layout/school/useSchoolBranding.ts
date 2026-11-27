'use client';

import { useMemo } from 'react';
import { useSchoolBrandingQuery } from '@/hooks/api/useSchools';
import { schoolBrandCssVariables } from '@/lib/schoolBrandColors';

export type SchoolBrandingView = {
  displayName: string;
  primaryColor: string;
  logoUrl?: string | null;
};

export function useSchoolBranding(slug: string, initial: SchoolBrandingView) {
  const query = useSchoolBrandingQuery(slug);

  const branding = useMemo(() => {
    const data = query.data;
    return {
      displayName: data?.displayName ?? initial.displayName,
      primaryColor: data?.primaryColor ?? initial.primaryColor,
      logoUrl: data?.logoUrl ?? initial.logoUrl ?? null,
    };
  }, [
    query.data,
    initial.displayName,
    initial.primaryColor,
    initial.logoUrl,
  ]);

  const brandStyle = useMemo(
    () => schoolBrandCssVariables(branding.primaryColor),
    [branding.primaryColor],
  );

  return { branding, brandStyle };
}
