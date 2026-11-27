import { TeacherGamesScreen } from '@/screens/teacher/Games/TeacherGamesScreen';

type PageProps = { params: Promise<{ slug: string }> };

export default async function TeacherGamesPage({ params }: PageProps) {
  const { slug } = await params;
  return <TeacherGamesScreen slug={slug} />;
}
