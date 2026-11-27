'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  addAdminYoutubeAllowlist,
  addSchoolYoutubeClip,
  assignSchoolLearnPack,
  createSchoolLearnPack,
  getSchoolLearnPack,
  getSchoolLearnSettings,
  listAdminLearnSubjects,
  listAdminLearnVideos,
  listAdminSpotlightClips,
  listAdminYoutubeAllowlist,
  listSchoolLearnPacks,
  previewSchoolLearnContent,
  publishSchoolLearnPack,
  setAdminLearnVideoStatus,
  updateSchoolLearnSettings,
  upsertAdminLearnSubject,
  upsertAdminLearnTopic,
  upsertAdminSpotlightClip,
  type LearnVideoQueueDto,
  type SchoolLearnSettingsDto,
} from '@/lib/api/learn';
import { queryKeys } from '@/lib/query/keys';

export function useSchoolLearnSettingsQuery(slug: string) {
  return useQuery({
    queryKey: queryKeys.learn.settings(slug),
    queryFn: () => getSchoolLearnSettings(slug),
    enabled: Boolean(slug),
  });
}

export function useUpdateSchoolLearnSettingsMutation(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (
      patch: Partial<Pick<SchoolLearnSettingsDto, 'learnEnabled' | 'spotlightEnabled'>>,
    ) => updateSchoolLearnSettings(slug, patch),
    onSuccess: data => {
      qc.setQueryData(queryKeys.learn.settings(slug), data);
    },
  });
}

export function useSchoolLearnPacksQuery(slug: string) {
  return useQuery({
    queryKey: queryKeys.learn.packs(slug),
    queryFn: async () => (await listSchoolLearnPacks(slug)).packs,
    enabled: Boolean(slug),
  });
}

export function useSchoolLearnPackQuery(slug: string, packId: string) {
  return useQuery({
    queryKey: queryKeys.learn.pack(slug, packId),
    queryFn: () => getSchoolLearnPack(slug, packId),
    enabled: Boolean(slug && packId),
  });
}

export function useCreateSchoolLearnPackMutation(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { title: string; description?: string }) =>
      createSchoolLearnPack(slug, input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.learn.packs(slug) });
    },
  });
}

export function useAddSchoolYoutubeClipMutation(slug: string, packId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      urlOrId: string;
      subjectSlugs?: string[];
      gradeBands?: string[];
      title?: string;
      channelId?: string;
      channelTitle?: string;
      durationSec?: number;
      notes?: string;
    }) => addSchoolYoutubeClip(slug, packId, input),
    onSuccess: () => {
      void qc.invalidateQueries({
        queryKey: queryKeys.learn.pack(slug, packId),
      });
    },
  });
}

export function usePublishSchoolLearnPackMutation(slug: string, packId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => publishSchoolLearnPack(slug, packId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.learn.packs(slug) });
      void qc.invalidateQueries({
        queryKey: queryKeys.learn.pack(slug, packId),
      });
    },
  });
}

export function useAssignSchoolLearnPackMutation(slug: string, packId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      gradeLabel?: string;
      classSectionId?: string;
      surface?: 'learn' | 'spotlight' | 'both';
      priority?: number;
    }) => assignSchoolLearnPack(slug, packId, input),
    onSuccess: () => {
      void qc.invalidateQueries({
        queryKey: queryKeys.learn.pack(slug, packId),
      });
    },
  });
}

export function usePreviewSchoolLearnMutation(slug: string) {
  return useMutation({
    mutationFn: (input: { classSectionId?: string; gradeLabel?: string }) =>
      previewSchoolLearnContent(slug, input),
  });
}

export function useAdminLearnSubjectsQuery() {
  return useQuery({
    queryKey: queryKeys.learn.adminSubjects(),
    queryFn: async () => (await listAdminLearnSubjects()).subjects,
  });
}

export function useUpsertAdminLearnSubjectMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: upsertAdminLearnSubject,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.learn.adminSubjects() });
    },
  });
}

export function useUpsertAdminLearnTopicMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: upsertAdminLearnTopic,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.learn.adminSubjects() });
    },
  });
}

export function useAdminLearnVideosQuery(status?: string) {
  return useQuery({
    queryKey: queryKeys.learn.adminVideos(status),
    queryFn: async () => (await listAdminLearnVideos(status)).videos,
  });
}

export function useSetAdminLearnVideoStatusMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      videoId: string;
      status: LearnVideoQueueDto['status'];
    }) => setAdminLearnVideoStatus(input.videoId, input.status),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['edution', 'learn', 'admin', 'videos'] });
    },
  });
}

export function useAdminSpotlightClipsQuery() {
  return useQuery({
    queryKey: queryKeys.learn.adminSpotlight(),
    queryFn: async () => (await listAdminSpotlightClips()).clips,
  });
}

export function useUpsertAdminSpotlightClipMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: upsertAdminSpotlightClip,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.learn.adminSpotlight() });
    },
  });
}

export function useAdminYoutubeAllowlistQuery() {
  return useQuery({
    queryKey: queryKeys.learn.adminAllowlist(),
    queryFn: async () => (await listAdminYoutubeAllowlist()).channels,
  });
}

export function useAddAdminYoutubeAllowlistMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: addAdminYoutubeAllowlist,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.learn.adminAllowlist() });
    },
  });
}
