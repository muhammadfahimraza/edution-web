'use client';

import { useCallback, useEffect, useRef } from 'react';
import { io, type Socket } from 'socket.io-client';
import { fetchWsAuth, type ChatMessageDto } from '@/lib/api/chat';

type MessageCreatedPayload = {
  type: 'message.created';
  channelId: string;
  message: ChatMessageDto;
};

type TypingPayload = {
  type: 'typing';
  channelId: string;
  typing?: {
    actorId: string;
    actorName: string;
    isTyping: boolean;
  };
};

export type ChatTypingState = {
  actorId: string;
  actorName: string;
};

function jwtSub(token: string): string | null {
  try {
    const part = token.split('.')[1];
    if (!part) return null;
    const json = atob(part.replace(/-/g, '+').replace(/_/g, '/'));
    const payload = JSON.parse(json) as { sub?: string };
    return typeof payload.sub === 'string' ? payload.sub : null;
  } catch {
    return null;
  }
}

export function useChatChannelSocket(
  channelId: string | null,
  onMessage: (message: ChatMessageDto) => void,
  onTyping?: (state: ChatTypingState | null) => void,
) {
  const handlerRef = useRef(onMessage);
  handlerRef.current = onMessage;
  const typingRef = useRef(onTyping);
  typingRef.current = onTyping;
  const socketRef = useRef<Socket | null>(null);
  const stopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const selfIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!channelId) return;

    let socket: Socket | null = null;
    let cancelled = false;

    void (async () => {
      try {
        const { token, socketUrl } = await fetchWsAuth();
        if (cancelled) return;

        selfIdRef.current = jwtSub(token);
        socket = io(socketUrl, {
          path: '/socket.io',
          transports: ['websocket', 'polling'],
          auth: { token },
          reconnection: true,
          reconnectionAttempts: Infinity,
          reconnectionDelay: 800,
        });
        if (cancelled) {
          socket.disconnect();
          return;
        }
        socketRef.current = socket;

        const join = () => {
          socket?.emit('channel:join', { channelId });
        };

        socket.on('connect', join);

        socket.on('message.created', (payload: MessageCreatedPayload) => {
          if (payload.channelId !== channelId || !payload.message) return;
          handlerRef.current(payload.message);
          // Clear typing when a message arrives from that actor.
          typingRef.current?.(null);
        });

        socket.on('typing', (payload: TypingPayload) => {
          if (payload.channelId !== channelId || !payload.typing) return;
          if (
            selfIdRef.current &&
            payload.typing.actorId === selfIdRef.current
          ) {
            return;
          }
          typingRef.current?.(
            payload.typing.isTyping
              ? {
                  actorId: payload.typing.actorId,
                  actorName: payload.typing.actorName,
                }
              : null,
          );
        });
      } catch {
        // REST still works without sockets
      }
    })();

    return () => {
      cancelled = true;
      if (stopTimerRef.current) clearTimeout(stopTimerRef.current);
      const active = socketRef.current ?? socket;
      if (active) {
        active.emit('channel:leave', { channelId });
        active.disconnect();
      }
      socketRef.current = null;
      typingRef.current?.(null);
    };
  }, [channelId]);

  const emitTyping = useCallback(
    (isTyping: boolean) => {
      if (!channelId || !socketRef.current?.connected) return;
      socketRef.current.emit('typing', { channelId, isTyping });
    },
    [channelId],
  );

  const notifyTyping = useCallback(() => {
    emitTyping(true);
    if (stopTimerRef.current) clearTimeout(stopTimerRef.current);
    stopTimerRef.current = setTimeout(() => emitTyping(false), 1800);
  }, [emitTyping]);

  const stopTyping = useCallback(() => {
    if (stopTimerRef.current) clearTimeout(stopTimerRef.current);
    emitTyping(false);
  }, [emitTyping]);

  return { notifyTyping, stopTyping };
}
