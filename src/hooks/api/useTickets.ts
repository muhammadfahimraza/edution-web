'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  escalateSchoolTicket,
  getAdminTicket,
  getSchoolTicket,
  getSchoolTickets,
  listEscalatedTickets,
  replyAdminTicket,
  replySchoolTicket,
} from '@/lib/api/tickets';
import { queryKeys } from '@/lib/query/keys';

export function useSchoolTicketsQuery(slug: string) {
  return useQuery({
    queryKey: queryKeys.tickets.school(slug),
    queryFn: () => getSchoolTickets(slug),
    enabled: Boolean(slug),
  });
}

export function useSchoolTicketQuery(slug: string, ticketId: string) {
  return useQuery({
    queryKey: queryKeys.tickets.detail(slug, ticketId),
    queryFn: () => getSchoolTicket(slug, ticketId),
    enabled: Boolean(slug && ticketId),
  });
}

export function useEscalatedTicketsQuery() {
  return useQuery({
    queryKey: queryKeys.tickets.escalated(),
    queryFn: () => listEscalatedTickets(),
  });
}

export function useAdminTicketQuery(ticketId: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.tickets.adminDetail(ticketId),
    queryFn: () => getAdminTicket(ticketId),
    enabled: enabled && Boolean(ticketId),
  });
}

export function useReplyAdminTicketMutation(ticketId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: string) => replyAdminTicket(ticketId, body),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.tickets.adminDetail(ticketId) });
      void qc.invalidateQueries({ queryKey: queryKeys.tickets.escalated() });
    },
  });
}

export function useReplySchoolTicketMutation(slug: string, ticketId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: string) => replySchoolTicket(slug, ticketId, body),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.tickets.detail(slug, ticketId) });
      void qc.invalidateQueries({ queryKey: queryKeys.tickets.school(slug) });
    },
  });
}

export function useEscalateSchoolTicketMutation(slug: string, ticketId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => escalateSchoolTicket(slug, ticketId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.tickets.detail(slug, ticketId) });
      void qc.invalidateQueries({ queryKey: queryKeys.tickets.school(slug) });
      void qc.invalidateQueries({ queryKey: queryKeys.tickets.escalated() });
    },
  });
}
