import { SchoolAdminGamesScreen } from '@/screens/school-admin/Games/SchoolAdminGamesScreen';

type PageProps = { params: Promise<{ slug: string }> };

export default async function SchoolAdminGamesPage({ params }: PageProps) {
  const { slug } = await params;
  return <SchoolAdminGamesScreen slug={slug} />;
}
