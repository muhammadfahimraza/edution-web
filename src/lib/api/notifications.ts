import { apiRequest } from './client';

export type NotificationDto = {
  id: string;
  title: string;
  body: string;
  kind: string;
  href: string | null;
  referenceType: string | null;
  referenceId: string | null;
  schoolId: string | null;
  read: boolean;
  readAt: string | null;
  createdAt: string;
  time: string;
};

export type NotificationPreferencesDto = {
  pushEnabled: boolean;
  ticketPush: boolean;
  homeworkPush: boolean;
  pointsPush: boolean;
};

export function listNotifications(opts?: { limit?: number; unreadOnly?: boolean }) {
  const params = new URLSearchParams();
  if (opts?.limit) params.set('limit', String(opts.limit));
  if (opts?.unreadOnly) params.set('unreadOnly', '1');
  const qs = params.toString();
  return apiRequest<{ notifications: NotificationDto[] }>(
    `/notifications${qs ? `?${qs}` : ''}`,
  );
}

export function markNotificationRead(id: string) {
  return apiRequest<{ id: string; readAt: string | null }>(
    `/notifications/${encodeURIComponent(id)}/read`,
    { method: 'PATCH', body: {} },
  );
}

export function markAllNotificationsRead() {
  return apiRequest<{ updated: number }>('/notifications/read-all', {
    method: 'POST',
    body: {},
  });
}

export function getNotificationPreferences() {
  return apiRequest<NotificationPreferencesDto>('/notifications/preferences');
}

export function updateNotificationPreferences(
  patch: Partial<NotificationPreferencesDto>,
) {
  return apiRequest<NotificationPreferencesDto>('/notifications/preferences', {
    method: 'PATCH',
    body: patch,
  });
}

export function registerPushToken(token: string, platform: 'ios' | 'android' | 'web') {
  return apiRequest<{ id: string; platform: string; updatedAt: string }>(
    '/devices/push-token',
    { method: 'POST', body: { token, platform } },
  );
}

/** Resolve notification href for school portal links. */
export function resolveNotificationHref(slug: string, href: string | null | undefined) {
  if (!href) return `/s/${slug}/notifications`;
  if (href.startsWith('/s/') || href.startsWith('/admin')) return href;
  return `/s/${slug}${href.startsWith('/') ? href : `/${href}`}`;
}
