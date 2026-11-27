import { apiRequest } from './client';

function schoolPath(slug: string, suffix: string) {
  return `/schools/${encodeURIComponent(slug)}${suffix}`;
}

export type TicketMessageDto = {
  id: string;
  author: string;
  authorName?: string;
  authorRole?: 'parent' | 'staff' | 'system';
  role: 'parent' | 'staff' | 'system';
  body: string;
  sentAt: string;
};

export type SchoolTicketDetailDto = {
  id: string;
  subject: string;
  category: string;
  requester: string;
  status: 'open' | 'in_progress' | 'resolved' | 'escalated';
  priority: 'high' | 'medium' | 'low';
  createdAt: string;
  escalated: boolean;
  studentName?: string;
  classSection?: string | null;
  messages: TicketMessageDto[];
};

export type SchoolTicketsListDto = {
  tickets: Array<{
    id: string;
    subject: string;
    category: string;
    requester: string;
    ageDays: number;
    priority: string;
    status: string;
  }>;
  kpis: Array<{ label: string; value: string; trend: 'up' | 'down' | 'neutral' }>;
  byCategory: Array<{ label: string; value: number }>;
};

export type EscalatedTicketDto = {
  id: string;
  schoolName: string;
  schoolSlug: string;
  subject: string;
  category: string;
  priority: 'high' | 'medium' | 'low';
  ageHours: number;
  assignee: string | null;
  status: 'open' | 'in_progress' | 'escalated' | 'resolved';
  requester?: string;
};

export function getSchoolTickets(slug: string, status?: string) {
  const qs = status ? `?status=${encodeURIComponent(status)}` : '';
  return apiRequest<SchoolTicketsListDto>(
    schoolPath(slug, `/principal/tickets${qs}`),
  );
}

export function getSchoolTicket(slug: string, ticketId: string) {
  return apiRequest<SchoolTicketDetailDto>(
    schoolPath(slug, `/tickets/${encodeURIComponent(ticketId)}`),
  );
}

export function replySchoolTicket(slug: string, ticketId: string, body: string) {
  return apiRequest<TicketMessageDto>(
    schoolPath(slug, `/tickets/${encodeURIComponent(ticketId)}/replies`),
    { method: 'POST', body: { body } },
  );
}

export function escalateSchoolTicket(slug: string, ticketId: string) {
  return apiRequest<{ id: string; status: string }>(
    schoolPath(slug, `/tickets/${encodeURIComponent(ticketId)}/escalate`),
    { method: 'POST', body: {} },
  );
}

export function patchSchoolTicketStatus(
  slug: string,
  ticketId: string,
  status: string,
) {
  return apiRequest<{ id: string; status: string }>(
    schoolPath(slug, `/tickets/${encodeURIComponent(ticketId)}`),
    { method: 'PATCH', body: { status } },
  );
}

export function listEscalatedTickets(status?: string) {
  const qs = status ? `?status=${encodeURIComponent(status)}` : '';
  return apiRequest<{ tickets: EscalatedTicketDto[] }>(
    `/admin/tickets/escalated${qs}`,
  );
}

export function getAdminTicket(ticketId: string) {
  return apiRequest<SchoolTicketDetailDto & { schoolSlug?: string }>(
    `/admin/tickets/${encodeURIComponent(ticketId)}`,
  );
}

export function replyAdminTicket(ticketId: string, body: string) {
  return apiRequest<TicketMessageDto>(
    `/admin/tickets/${encodeURIComponent(ticketId)}/replies`,
    { method: 'POST', body: { body } },
  );
}
