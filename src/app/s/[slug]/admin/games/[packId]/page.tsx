import { SchoolAdminGamePackScreen } from '@/screens/school-admin/Games/SchoolAdminGamePackScreen';

type PageProps = { params: Promise<{ slug: string; packId: string }> };

export default async function SchoolAdminGamePackPage({ params }: PageProps) {
  const { slug, packId } = await params;
  return <SchoolAdminGamePackScreen slug={slug} packId={packId} />;
}
