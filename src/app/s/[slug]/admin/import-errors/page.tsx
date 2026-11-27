import { SchoolAdminImportErrorsScreen } from '@/screens/school-admin/ImportErrors/SchoolAdminImportErrorsScreen';

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function SchoolAdminImportErrorsPage({ params }: PageProps) {
  const { slug } = await params;
  return <SchoolAdminImportErrorsScreen slug={slug} />;
}
