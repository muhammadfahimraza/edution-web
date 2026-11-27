'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  addAdminGamePackItems,
  addSchoolGamePackItems,
  assignSchoolGamePack,
  createAdminGamePack,
  createSchoolGamePack,
  getAdminGamePack,
  getSchoolGamePack,
  getSchoolGameSettings,
  listAdminGamePacks,
  listSchoolGamePacks,
  previewSchoolGameContent,
  publishAdminGamePack,
  publishSchoolGamePack,
  seedAdminGameDefaults,
  updateSchoolGameSettings,
  type GameContentKind,
  type SchoolGameSettingsDto,
} from '@/lib/api/games';
import { queryKeys } from '@/lib/query/keys';

export function useSchoolGameSettingsQuery(slug: string) {
  return useQuery({
    queryKey: queryKeys.games.settings(slug),
    queryFn: () => getSchoolGameSettings(slug),
    enabled: Boolean(slug),
  });
}

export function useUpdateSchoolGameSettingsMutation(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (patch: Partial<SchoolGameSettingsDto>) =>
      updateSchoolGameSettings(slug, patch),
    onSuccess: data => {
      qc.setQueryData(queryKeys.games.settings(slug), data);
    },
  });
}

export function useSchoolGamePacksQuery(slug: string) {
  return useQuery({
    queryKey: queryKeys.games.packs(slug),
    queryFn: async () => (await listSchoolGamePacks(slug)).packs,
    enabled: Boolean(slug),
  });
}

export function useSchoolGamePackQuery(slug: string, packId: string) {
  return useQuery({
    queryKey: queryKeys.games.pack(slug, packId),
    queryFn: () => getSchoolGamePack(slug, packId),
    enabled: Boolean(slug && packId),
  });
}

export function useCreateSchoolGamePackMutation(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      title: string;
      description?: string;
      gameSlugs: string[];
    }) => createSchoolGamePack(slug, input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.games.packs(slug) });
    },
  });
}

export function useAddSchoolGamePackItemsMutation(slug: string, packId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (
      items: Array<{
        contentKind: GameContentKind;
        contentKey?: string;
        payload: Record<string, unknown>;
      }>,
    ) => addSchoolGamePackItems(slug, packId, items),
    onSuccess: () => {
      void qc.invalidateQueries({
        queryKey: queryKeys.games.pack(slug, packId),
      });
    },
  });
}

export function usePublishSchoolGamePackMutation(slug: string, packId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => publishSchoolGamePack(slug, packId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.games.packs(slug) });
      void qc.invalidateQueries({
        queryKey: queryKeys.games.pack(slug, packId),
      });
    },
  });
}

export function useAssignSchoolGamePackMutation(slug: string, packId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      gradeLabel?: string;
      classSectionId?: string;
      gameSlug?: string;
    }) => assignSchoolGamePack(slug, packId, input),
    onSuccess: () => {
      void qc.invalidateQueries({
        queryKey: queryKeys.games.pack(slug, packId),
      });
    },
  });
}

export function usePreviewSchoolGameMutation(slug: string) {
  return useMutation({
    mutationFn: (input: {
      gameSlug: string;
      classSectionId?: string;
      gradeLabel?: string;
      difficulty?: 'easy' | 'medium' | 'hard';
    }) => previewSchoolGameContent(slug, input),
  });
}

export function useAdminGamePacksQuery() {
  return useQuery({
    queryKey: queryKeys.admin.gamesPacks(),
    queryFn: async () => (await listAdminGamePacks()).packs,
  });
}

export function useAdminGamePackQuery(packId: string) {
  return useQuery({
    queryKey: queryKeys.admin.gamePack(packId),
    queryFn: () => getAdminGamePack(packId),
    enabled: Boolean(packId),
  });
}

export function useCreateAdminGamePackMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createAdminGamePack,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.admin.gamesPacks() });
    },
  });
}

export function useAddAdminGamePackItemsMutation(packId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (
      items: Array<{
        contentKind: GameContentKind;
        payload: Record<string, unknown>;
      }>,
    ) => addAdminGamePackItems(packId, items),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.admin.gamePack(packId) });
    },
  });
}

export function usePublishAdminGamePackMutation(packId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => publishAdminGamePack(packId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.admin.gamesPacks() });
      void qc.invalidateQueries({ queryKey: queryKeys.admin.gamePack(packId) });
    },
  });
}

export function useSeedAdminGameDefaultsMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: seedAdminGameDefaults,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.admin.gamesPacks() });
    },
  });
}
