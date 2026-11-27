import { TeacherLearnPackScreen } from '@/screens/teacher/Learn/TeacherLearnPackScreen';

type PageProps = { params: Promise<{ slug: string; packId: string }> };

export default async function TeacherLearnPackPage({ params }: PageProps) {
  const { slug, packId } = await params;
  return <TeacherLearnPackScreen slug={slug} packId={packId} />;
}
