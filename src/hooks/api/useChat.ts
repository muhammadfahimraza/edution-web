'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getSchoolChatPolicy,
  getSchoolChatReports,
  listChatChannels,
  listChatMessages,
  postChatMessage,
  updateSchoolChatPolicy,
  updateSchoolChatReportStatus,
  type ChatPolicyDto,
} from '@/lib/api/chat';
import { queryKeys } from '@/lib/query/keys';

export function useChatChannelsQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.chat.channels(),
    queryFn: listChatChannels,
    enabled,
  });
}

export function useChatMessagesQuery(channelId: string | null) {
  return useQuery({
    queryKey: queryKeys.chat.messages(channelId ?? 'none'),
    queryFn: () => listChatMessages(channelId!, { limit: 80 }),
    enabled: Boolean(channelId),
  });
}

export function usePostChatMessageMutation(channelId: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { text?: string; file?: File }) => {
      if (!channelId) {
        throw new Error('No channel selected');
      }
      return postChatMessage(channelId, input);
    },
    onSuccess: () => {
      if (!channelId) return;
      void queryClient.invalidateQueries({
        queryKey: queryKeys.chat.messages(channelId),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.chat.channels(),
      });
    },
  });
}

export function useChatPolicyQuery(slug: string) {
  return useQuery({
    queryKey: queryKeys.chat.policy(slug),
    queryFn: () => getSchoolChatPolicy(slug),
    enabled: Boolean(slug),
  });
}

export function useUpdateChatPolicyMutation(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (patch: Partial<ChatPolicyDto>) =>
      updateSchoolChatPolicy(slug, patch),
    onSuccess: data => {
      queryClient.setQueryData(queryKeys.chat.policy(slug), data);
    },
  });
}

export function useChatReportsQuery(slug: string) {
  return useQuery({
    queryKey: queryKeys.chat.reports(slug),
    queryFn: () => getSchoolChatReports(slug),
    enabled: Boolean(slug),
  });
}

export function useUpdateChatReportMutation(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      reportId: string;
      status: 'pending' | 'reviewed' | 'action_taken';
    }) => updateSchoolChatReportStatus(slug, input.reportId, input.status),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.chat.reports(slug),
      });
    },
  });
}
