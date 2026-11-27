import { SchoolAdminLearnPackScreen } from '@/screens/school-admin/Learn/SchoolAdminLearnPackScreen';

type PageProps = { params: Promise<{ slug: string; packId: string }> };

export default async function SchoolAdminLearnPackPage({ params }: PageProps) {
  const { slug, packId } = await params;
  return <SchoolAdminLearnPackScreen slug={slug} packId={packId} />;
}
