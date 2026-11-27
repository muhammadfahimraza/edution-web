import { apiRequest } from './client';

export type ChatChannelDto = {
  id: string;
  kind: 'class_section' | 'school';
  title: string;
  subject: string;
  classLabel: string;
  classSectionId: string | null;
  isSchoolChannel: boolean;
  lastMessagePreview: string;
  lastMessageAt: string;
  lastMessageAtIso: string | null;
  unreadCount: number;
  muted: boolean;
  pinned: boolean;
  childId?: string;
  childName?: string;
  canSend: boolean;
};

export type ChatAttachmentDto = {
  name: string;
  previewUrl?: string;
  mimeType?: string;
  uri?: string;
};

export type ChatMessageDto = {
  id: string;
  channelId: string;
  kind: 'text' | 'image' | 'file' | 'audio' | 'system';
  senderName: string;
  senderRole: 'self' | 'teacher' | 'classmate' | 'admin' | 'parent';
  senderType: 'student' | 'parent' | 'staff';
  isOwn?: boolean;
  text?: string;
  body: string;
  time: string;
  createdAt: string;
  media?: {
    id: string;
    kind: 'image' | 'pdf' | 'audio';
    label: string;
    durationSec?: number;
    uri?: string;
    mimeType?: string;
  };
  attachment?: ChatAttachmentDto;
  replyTo?: {
    id: string;
    senderName: string;
    preview: string;
  };
};

export function listChatChannels() {
  return apiRequest<{ channels: ChatChannelDto[] }>('/chat/channels');
}

export function listChatMessages(
  channelId: string,
  opts: { cursor?: string; limit?: number } = {},
) {
  const params = new URLSearchParams();
  if (opts.cursor) params.set('cursor', opts.cursor);
  if (opts.limit) params.set('limit', String(opts.limit));
  const qs = params.toString();
  return apiRequest<{
    messages: ChatMessageDto[];
    nextCursor: string | null;
  }>(`/chat/channels/${encodeURIComponent(channelId)}/messages${qs ? `?${qs}` : ''}`);
}

export function postChatMessage(
  channelId: string,
  input: {
    text?: string;
    replyToId?: string;
    file?: File;
  },
) {
  const form = new FormData();
  if (input.text) form.append('text', input.text);
  if (input.replyToId) form.append('replyToId', input.replyToId);
  if (input.file) form.append('file', input.file);
  return apiRequest<ChatMessageDto>(
    `/chat/channels/${encodeURIComponent(channelId)}/messages`,
    {
      method: 'POST',
      body: form,
    },
  );
}

export function markChatChannelRead(channelId: string) {
  return apiRequest<{ ok: true; lastReadAt: string }>(
    `/chat/channels/${encodeURIComponent(channelId)}/read`,
    { method: 'POST', body: {} },
  );
}

export function updateChatChannelPreferences(
  channelId: string,
  patch: { muted?: boolean; pinned?: boolean },
) {
  return apiRequest<{ channelId: string; muted: boolean; pinned: boolean }>(
    `/chat/channels/${encodeURIComponent(channelId)}/preferences`,
    { method: 'PATCH', body: patch },
  );
}

export function reportChatMessage(
  messageId: string,
  input: { reason: string; details?: string },
) {
  return apiRequest<{ id: string; messageId: string; reason: string; status: string }>(
    `/chat/messages/${encodeURIComponent(messageId)}/report`,
    { method: 'POST', body: input },
  );
}

export type ChatPolicyDto = {
  studentsCanSend: boolean;
  studentFileAttachments: boolean;
  voiceNotes: boolean;
  parentsCanSend: boolean;
  parentTeacherChat: boolean;
  externalLinks: boolean;
  moderationAutoFlag: boolean;
};

export function getSchoolChatPolicy(slug: string) {
  return apiRequest<ChatPolicyDto>(
    `/schools/${encodeURIComponent(slug)}/chat-policy`,
  );
}

export function updateSchoolChatPolicy(slug: string, patch: Partial<ChatPolicyDto>) {
  return apiRequest<ChatPolicyDto>(
    `/schools/${encodeURIComponent(slug)}/chat-policy`,
    { method: 'PATCH', body: patch },
  );
}

export type ChatReportRowDto = {
  id: string;
  channel: string;
  sender: string;
  excerpt: string;
  reason: string;
  flaggedAt: string;
  status: 'pending' | 'reviewed' | 'action_taken';
  source: 'user' | 'auto';
  details: string | null;
};

export function getSchoolChatReports(slug: string) {
  return apiRequest<{
    kpis: Array<{ label: string; value: string; trend: 'up' | 'down' | 'neutral' }>;
    rows: ChatReportRowDto[];
  }>(`/schools/${encodeURIComponent(slug)}/chat-reports`);
}

export function updateSchoolChatReportStatus(
  slug: string,
  reportId: string,
  status: 'pending' | 'reviewed' | 'action_taken',
) {
  return apiRequest<{ id: string; status: string }>(
    `/schools/${encodeURIComponent(slug)}/chat-reports/${encodeURIComponent(reportId)}`,
    { method: 'PATCH', body: { status } },
  );
}

export async function fetchWsAuth(): Promise<{ token: string; socketUrl: string }> {
  const response = await fetch('/api/auth/ws-token', {
    method: 'GET',
    credentials: 'same-origin',
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) {
    throw new Error('Could not authorize realtime chat');
  }
  return response.json() as Promise<{ token: string; socketUrl: string }>;
}
