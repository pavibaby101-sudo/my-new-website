'use client';

import { useCallback, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useChat } from '@/hooks/useChat';
import { ChatLauncher } from './ChatLauncher';
import { ChatPanel } from './ChatPanel';

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState(false);
  const launcherRef = useRef<HTMLButtonElement>(null);
  // Ids of messages whose typewriter reveal has finished. Kept here (not in the
  // panel) so closing and reopening the panel never re-types an old reply.
  const typedIdsRef = useRef<Set<string>>(new Set());
  const { messages, loading, error, send, clear } = useChat();

  const isTyped = useCallback((id: string) => typedIdsRef.current.has(id), []);
  const onTyped = useCallback((id: string) => {
    typedIdsRef.current.add(id);
  }, []);

  const markAllTyped = useCallback(() => {
    for (const m of messages) typedIdsRef.current.add(m.id);
  }, [messages]);

  const close = useCallback(() => {
    markAllTyped();
    setOpen(false);
  }, [markAllTyped]);

  const toggle = useCallback(() => {
    if (open) {
      markAllTyped();
    } else {
      setSeen(true);
    }
    setOpen(!open);
  }, [open, markAllTyped]);

  const handleClear = useCallback(() => {
    typedIdsRef.current.clear();
    clear();
  }, [clear]);

  return (
    <>
      <AnimatePresence>
        {open && (
          <ChatPanel
            key="chat-panel"
            open={open}
            onClose={close}
            onSend={send}
            onClear={handleClear}
            messages={messages}
            loading={loading}
            error={error}
            isTyped={isTyped}
            onTyped={onTyped}
          />
        )}
      </AnimatePresence>

      <ChatLauncher
        open={open}
        onClick={toggle}
        hasUnread={!seen}
        buttonRef={launcherRef}
      />
    </>
  );
}
