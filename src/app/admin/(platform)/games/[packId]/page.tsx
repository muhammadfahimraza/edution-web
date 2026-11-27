import { AdminGamePackScreen } from '@/screens/admin/Games/AdminGamePackScreen';

type PageProps = { params: Promise<{ packId: string }> };

export default async function AdminGamePackPage({ params }: PageProps) {
  const { packId } = await params;
  return <AdminGamePackScreen packId={packId} />;
}
