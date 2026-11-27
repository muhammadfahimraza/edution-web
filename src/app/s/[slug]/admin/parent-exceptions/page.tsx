import { SchoolAdminParentExceptionsScreen } from '@/screens/school-admin/ParentExceptions/SchoolAdminParentExceptionsScreen';

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function SchoolAdminParentExceptionsPage({ params }: PageProps) {
  const { slug } = await params;
  return <SchoolAdminParentExceptionsScreen slug={slug} />;
}
