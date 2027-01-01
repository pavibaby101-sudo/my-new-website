'use client';

import { useCallback, useEffect, useRef } from 'react';
import type { ChatMessage } from '@/lib/types';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { ChatBubble } from './ChatBubble';
import { TypingDots } from './TypingDots';

interface Props {
  messages: ChatMessage[];
  loading: boolean;
  greeting: string;
  isTyped: (id: string) => boolean;
  onTyped: (id: string) => void;
}

export function ChatMessageList({ messages, loading, greeting, isTyped, onTyped }: Props) {
  const listRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<number | null>(null);
  const reduced = useReducedMotion();

  const scrollToBottom = useCallback((behavior: ScrollBehavior) => {
    const el = listRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
  }, []);

  useEffect(() => {
    scrollToBottom(reduced ? 'auto' : 'smooth');
  }, [messages.length, loading, reduced, scrollToBottom]);

  // Throttled follow-along while a reply types out: at most one scroll per frame.
  const handleProgress = useCallback(() => {
    if (frameRef.current !== null) return;
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = null;
      const el = listRef.current;
      if (el) el.scrollTop = el.scrollHeight;
    });
  }, []);

  useEffect(
    () => () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    },
    [],
  );

  return (
    <div
      ref={listRef}
      role="log"
      aria-live="polite"
      aria-atomic="false"
      aria-label="Conversation"
      className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
    >
      {messages.length === 0 && !loading && (
        <div className="mr-auto max-w-[92%] rounded-[10px] rounded-bl-[4px] border border-[var(--border)] bg-[rgba(225,224,204,0.06)] px-3.5 py-2.5">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
            Cinder
          </p>
          <p className="mt-1 text-[13px] leading-[1.5] text-[var(--text)]">{greeting}</p>
        </div>
      )}

      {messages.map((m) => (
        <ChatBubble
          key={m.id}
          message={m}
          animate={m.role === 'assistant' && !isTyped(m.id)}
          onProgress={handleProgress}
          onComplete={onTyped}
        />
      ))}

      {loading && (
        <div className="mr-auto flex w-fit items-center rounded-[10px] rounded-bl-[4px] border border-[var(--border)] bg-[rgba(225,224,204,0.06)] px-3.5 py-3">
          <TypingDots />
        </div>
      )}
    </div>
  );
}
