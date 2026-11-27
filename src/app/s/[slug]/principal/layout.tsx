import { notFound } from 'next/navigation';
import { PrincipalShell } from '@/components/layout/school/PrincipalShell';
import { fetchPublicSchoolBranding } from '@/lib/api/school-branding.server';

export default async function PrincipalLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const branding = await fetchPublicSchoolBranding(slug);
  if (!branding) {
    notFound();
  }

  return (
    <PrincipalShell
      slug={slug}
      branding={{
        displayName: branding.displayName,
        primaryColor: branding.primaryColor,
        logoUrl: branding.logoUrl,
      }}>
      {children}
    </PrincipalShell>
  );
}
