import { apiRequest } from './client';

function schoolPath(slug: string, suffix: string) {
  return `/schools/${encodeURIComponent(slug)}${suffix}`;
}

export type SchoolLearnSettingsDto = {
  schoolId: string;
  learnEnabled: boolean;
  spotlightEnabled: boolean;
};

export type LearnContentPackDto = {
  id: string;
  scope: 'platform' | 'school';
  schoolId: string | null;
  title: string;
  description: string;
  status: 'draft' | 'published' | 'archived';
  createdByStaffId: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: { items: number; assignments: number };
  assignments?: Array<{
    id: string;
    gradeLabel: string | null;
    classSectionId: string | null;
    surface: string;
    priority: number;
    active: boolean;
  }>;
};

export type LearnContentItemDto = {
  id: string;
  packId: string;
  kind: string;
  contentKey: string;
  payload: Record<string, unknown>;
  subjectSlugs: string[];
  gradeBands: string[];
  locale: string;
};

export type LearnContentPackDetailDto = LearnContentPackDto & {
  items: LearnContentItemDto[];
  assignments: NonNullable<LearnContentPackDto['assignments']>;
};

export type LearnSubjectAdminDto = {
  id: string;
  slug: string;
  label: string;
  iconKey: string;
  sortOrder: number;
  enabled: boolean;
  topics: Array<{
    id: string;
    slug: string;
    title: string;
    description: string;
    sortOrder: number;
    _count: { videos: number };
  }>;
  _count: { topics: number };
};

export type LearnVideoQueueDto = {
  id: string;
  title: string;
  description: string;
  creatorName: string;
  durationSec: number;
  storageKey: string;
  status: 'draft' | 'pending_review' | 'approved' | 'rejected' | 'archived';
  pointsReward: number;
  updatedAt: string;
  topic: {
    title: string;
    subject: { label: string; slug: string };
  };
  creator: { displayName: string } | null;
};

export type SpotlightClipAdminDto = {
  id: string;
  youtubeVideoId: string;
  title: string;
  channelId: string;
  channelTitle: string;
  subjectSlugs: string[];
  gradeBands: string[];
  language: string;
  tags: string[];
  durationSec: number | null;
  status: string;
  publishedAt: string;
};

export type YoutubeChannelAllowlistDto = {
  id: string;
  channelId: string;
  title: string;
  scope: string;
  schoolId: string | null;
  enabled: boolean;
};

export async function getSchoolLearnSettings(slug: string) {
  return apiRequest<SchoolLearnSettingsDto>(schoolPath(slug, '/learn/settings'));
}

export async function updateSchoolLearnSettings(
  slug: string,
  patch: Partial<Pick<SchoolLearnSettingsDto, 'learnEnabled' | 'spotlightEnabled'>>,
) {
  return apiRequest<SchoolLearnSettingsDto>(schoolPath(slug, '/learn/settings'), {
    method: 'PATCH',
    body: patch,
  });
}

export async function listSchoolLearnPacks(slug: string) {
  return apiRequest<{ packs: LearnContentPackDto[] }>(
    schoolPath(slug, '/learn/packs'),
  );
}

export async function createSchoolLearnPack(
  slug: string,
  input: { title: string; description?: string },
) {
  return apiRequest<LearnContentPackDto>(schoolPath(slug, '/learn/packs'), {
    method: 'POST',
    body: input,
  });
}

export async function getSchoolLearnPack(slug: string, packId: string) {
  return apiRequest<LearnContentPackDetailDto>(
    schoolPath(slug, `/learn/packs/${packId}`),
  );
}

export async function addSchoolYoutubeClip(
  slug: string,
  packId: string,
  input: {
    urlOrId: string;
    subjectSlugs?: string[];
    gradeBands?: string[];
    title?: string;
    channelId?: string;
    channelTitle?: string;
    durationSec?: number;
    notes?: string;
  },
) {
  return apiRequest<LearnContentItemDto>(
    schoolPath(slug, `/learn/packs/${packId}/items/youtube`),
    { method: 'POST', body: input },
  );
}

export async function publishSchoolLearnPack(slug: string, packId: string) {
  return apiRequest<LearnContentPackDto>(
    schoolPath(slug, `/learn/packs/${packId}/publish`),
    { method: 'POST', body: {} },
  );
}

export async function assignSchoolLearnPack(
  slug: string,
  packId: string,
  input: {
    gradeLabel?: string;
    classSectionId?: string;
    surface?: 'learn' | 'spotlight' | 'both';
    priority?: number;
  },
) {
  return apiRequest(schoolPath(slug, `/learn/packs/${packId}/assignments`), {
    method: 'POST',
    body: input,
  });
}

export async function previewSchoolLearnContent(
  slug: string,
  input: { classSectionId?: string; gradeLabel?: string },
) {
  return apiRequest<{ schoolPicks: Array<Record<string, unknown>> }>(
    schoolPath(slug, '/learn/preview'),
    {
      method: 'POST',
      body: input,
    },
  );
}

export async function previewYoutubeUrl(
  slug: string,
  input: {
    urlOrId: string;
    title?: string;
    channelId?: string;
    channelTitle?: string;
    durationSec?: number;
  },
) {
  return apiRequest<Record<string, unknown>>(
    schoolPath(slug, '/learn/youtube/preview'),
    { method: 'POST', body: input },
  );
}

export async function listAdminLearnSubjects() {
  return apiRequest<{ subjects: LearnSubjectAdminDto[] }>('/admin/learn/subjects');
}

export async function upsertAdminLearnSubject(input: {
  id?: string;
  slug: string;
  label: string;
  iconKey?: string;
  sortOrder?: number;
  enabled?: boolean;
}) {
  return apiRequest('/admin/learn/subjects', { method: 'POST', body: input });
}

export async function upsertAdminLearnTopic(input: {
  id?: string;
  subjectId: string;
  slug: string;
  title: string;
  description?: string;
  sortOrder?: number;
}) {
  return apiRequest('/admin/learn/topics', { method: 'POST', body: input });
}

export async function listAdminLearnVideos(status?: string) {
  const q = status ? `?status=${encodeURIComponent(status)}` : '';
  return apiRequest<{ videos: LearnVideoQueueDto[] }>(`/admin/learn/videos${q}`);
}

export async function setAdminLearnVideoStatus(
  videoId: string,
  status: LearnVideoQueueDto['status'],
) {
  return apiRequest(`/admin/learn/videos/${encodeURIComponent(videoId)}/status`, {
    method: 'POST',
    body: { status },
  });
}

export async function listAdminSpotlightClips() {
  return apiRequest<{ clips: SpotlightClipAdminDto[] }>('/admin/spotlight/clips');
}

export async function upsertAdminSpotlightClip(input: {
  id?: string;
  urlOrId: string;
  subjectSlugs?: string[];
  gradeBands?: string[];
  language?: string;
  tags?: string[];
  status?: 'draft' | 'approved' | 'archived';
  title?: string;
  channelId?: string;
  channelTitle?: string;
  durationSec?: number;
}) {
  return apiRequest('/admin/spotlight/clips', { method: 'POST', body: input });
}

export async function listAdminYoutubeAllowlist() {
  return apiRequest<{ channels: YoutubeChannelAllowlistDto[] }>(
    '/admin/learn/youtube-allowlist',
  );
}

export async function addAdminYoutubeAllowlist(input: {
  channelId: string;
  title: string;
}) {
  return apiRequest('/admin/learn/youtube-allowlist', {
    method: 'POST',
    body: input,
  });
}
