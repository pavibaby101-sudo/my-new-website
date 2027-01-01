'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { sendChatMessage } from '@/lib/chat';
import type { ChatMessage } from '@/lib/types';
import { useSessionId } from './useSessionId';

export interface ChatState {
  messages: ChatMessage[];
  loading: boolean;
  error: string | null;
  send: (content: string) => Promise<void>;
  clear: () => void;
}

export function useChat(): ChatState {
  const sessionId = useSessionId();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  // Synchronous guard: two submits in one frame must not race the state update.
  const inFlightRef = useRef(false);

  useEffect(() => () => abortRef.current?.abort(), []);

  const send = useCallback(
    async (content: string) => {
      const trimmed = content.trim();
      if (!trimmed || inFlightRef.current) return;
      inFlightRef.current = true;
      setError(null);

      const userMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'user',
        content: trimmed,
        createdAt: Date.now(),
      };
      setMessages((m) => [...m, userMsg]);
      setLoading(true);

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const reply = await sendChatMessage({
          sessionId: sessionId ?? crypto.randomUUID(),
          message: trimmed,
          signal: controller.signal,
        });
        setMessages((m) => [
          ...m,
          {
            id: crypto.randomUUID(),
            role: 'assistant',
            content: reply,
            createdAt: Date.now(),
          },
        ]);
      } catch (e) {
        if ((e as Error).name !== 'AbortError') {
          setError('Something went wrong. Please try again.');
        }
      } finally {
        inFlightRef.current = false;
        if (!controller.signal.aborted) setLoading(false);
      }
    },
    [sessionId],
  );

  const clear = useCallback(() => {
    abortRef.current?.abort();
    inFlightRef.current = false;
    setMessages([]);
    setError(null);
    setLoading(false);
  }, []);

  return { messages, loading, error, send, clear };
}
