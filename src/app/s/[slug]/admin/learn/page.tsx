import { SchoolAdminLearnScreen } from '@/screens/school-admin/Learn/SchoolAdminLearnScreen';

type PageProps = { params: Promise<{ slug: string }> };

export default async function SchoolAdminLearnPage({ params }: PageProps) {
  const { slug } = await params;
  return <SchoolAdminLearnScreen slug={slug} />;
}
