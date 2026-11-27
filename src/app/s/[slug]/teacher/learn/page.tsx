import { TeacherLearnScreen } from '@/screens/teacher/Learn/TeacherLearnScreen';

type PageProps = { params: Promise<{ slug: string }> };

export default async function TeacherLearnPage({ params }: PageProps) {
  const { slug } = await params;
  return <TeacherLearnScreen slug={slug} />;
}
