'use client';

import { SchoolAdminGamePackScreen } from '@/screens/school-admin/Games/SchoolAdminGamePackScreen';

/** Teacher pack editor reuses school-admin pack UI (ACL enforced by API). */
export function TeacherGamePackScreen({
  slug,
  packId,
}: {
  slug: string;
  packId: string;
}) {
  return <SchoolAdminGamePackScreen slug={slug} packId={packId} />;
}
