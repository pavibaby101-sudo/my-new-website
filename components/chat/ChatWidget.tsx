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
  const { messages, loading, error, send, clear } = useChat();

  const close = useCallback(() => setOpen(false), []);
  const toggle = useCallback(() => {
    if (!open) setSeen(true);
    setOpen(!open);
  }, [open]);

  return (
    <>
      <AnimatePresence>
        {open && (
          <ChatPanel
            key="chat-panel"
            open={open}
            onClose={close}
            onSend={send}
            onClear={clear}
            messages={messages}
            loading={loading}
            error={error}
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
