import { TeacherGamePackScreen } from '@/screens/teacher/Games/TeacherGamePackScreen';

type PageProps = { params: Promise<{ slug: string; packId: string }> };

export default async function TeacherGamePackPage({ params }: PageProps) {
  const { slug, packId } = await params;
  return <TeacherGamePackScreen slug={slug} packId={packId} />;
}
