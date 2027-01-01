'use client';

import { useRef } from 'react';
import { motion } from 'framer-motion';
import type { ChatMessage } from '@/lib/types';
import { cn } from '@/lib/cn';
import { chatPanel } from '@/components/motion/variants';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { useLockBodyScroll } from '@/hooks/useLockBodyScroll';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { ChatHeader } from './ChatHeader';
import { ChatInput } from './ChatInput';
import { ChatMessageList } from './ChatMessageList';
import { QuickReplies } from './QuickReplies';

interface Props {
  open: boolean;
  onClose: () => void;
  onSend: (content: string) => void;
  onClear: () => void;
  messages: ChatMessage[];
  loading: boolean;
  error: string | null;
  isTyped: (id: string) => boolean;
  onTyped: (id: string) => void;
}

const GREETING =
  "Hey there! 👋 Really glad you stopped by. I'm here to help with anything about our ebooks and digital kits—licensing, instant downloads, or checkout. What can I help you with today?";

export function ChatPanel({
  open,
  onClose,
  onSend,
  onClear,
  messages,
  loading,
  error,
  isTyped,
  onTyped,
}: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const isMobile = useMediaQuery('(max-width: 639px)');

  useFocusTrap(panelRef, open, onClose);
  useLockBodyScroll(isMobile && open);

  const showQuickReplies = messages.length === 0 && !loading;

  return (
    <motion.div
      ref={panelRef}
      id="chat-panel"
      role="dialog"
      aria-modal={isMobile ? true : undefined}
      aria-label="Product assistant"
      tabIndex={-1}
      variants={chatPanel}
      initial="hidden"
      animate="visible"
      exit="exit"
      className={cn(
        'fixed z-[var(--z-chat)] flex flex-col overflow-hidden rounded-2xl border border-[rgba(225,224,204,0.15)] bg-[var(--bg-card)] shadow-[var(--shadow-lg)] backdrop-blur-xl focus:outline-none',
        isMobile
          ? 'inset-x-3 bottom-3 h-[min(640px,calc(100svh-5rem))]'
          : 'bottom-[84px] right-5 h-[min(600px,calc(100svh-7rem))] w-[384px]',
      )}
    >
      <ChatHeader onClose={onClose} onClear={onClear} hasMessages={messages.length > 0} />

      <ChatMessageList
        messages={messages}
        loading={loading}
        greeting={GREETING}
        isTyped={isTyped}
        onTyped={onTyped}
      />

      {showQuickReplies && <QuickReplies onPick={onSend} />}

      {error && (
        <p
          role="alert"
          className="mx-4 mb-2 rounded-[8px] border border-[color-mix(in_srgb,var(--danger)_40%,transparent)] bg-[color-mix(in_srgb,var(--danger)_10%,transparent)] px-3 py-2 text-xs text-[var(--danger)]"
        >
          {error}
        </p>
      )}

      <ChatInput onSend={onSend} disabled={loading} />
    </motion.div>
  );
}
