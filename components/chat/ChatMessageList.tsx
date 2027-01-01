'use client';

import { useEffect, useRef } from 'react';
import type { ChatMessage } from '@/lib/types';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { ChatBubble } from './ChatBubble';
import { TypingDots } from './TypingDots';

interface Props {
  messages: ChatMessage[];
  loading: boolean;
  greeting: string;
}

export function ChatMessageList({ messages, loading, greeting }: Props) {
  const endRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = endRef.current;
    if (!el) return;
    if (typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'end' });
    }
  }, [messages.length, loading, reduced]);

  return (
    <div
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
          <p className="mt-1 text-[13px] leading-relaxed text-[var(--text)]">{greeting}</p>
        </div>
      )}

      {messages.map((m) => (
        <ChatBubble key={m.id} message={m} />
      ))}

      {loading && (
        <div className="mr-auto flex w-fit items-center rounded-[10px] rounded-bl-[4px] border border-[var(--border)] bg-[rgba(225,224,204,0.06)] px-3.5 py-3">
          <TypingDots />
        </div>
      )}

      <div ref={endRef} />
    </div>
  );
}
