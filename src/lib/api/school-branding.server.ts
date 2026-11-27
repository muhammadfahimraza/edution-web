/**
 * Server-side public branding fetch for school layouts.
 */
export type PublicSchoolBranding = {
  displayName: string;
  primaryColor: string;
  logoUrl: string | null;
  shortName: string | null;
};

export async function fetchPublicSchoolBranding(
  slug: string,
): Promise<PublicSchoolBranding | null> {
  const base =
    process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, '') ??
    'http://localhost:3005/api/v1';

  try {
    const response = await fetch(
      `${base}/schools/${encodeURIComponent(slug)}/branding`,
      {
        headers: { Accept: 'application/json' },
        next: { revalidate: 60 },
      },
    );
    if (!response.ok) return null;
    return (await response.json()) as PublicSchoolBranding;
  } catch {
    return null;
  }
}
