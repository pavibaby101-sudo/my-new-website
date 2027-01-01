'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { MessageCircle, X } from 'lucide-react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface Props {
  open: boolean;
  onClick: () => void;
  hasUnread: boolean;
  buttonRef?: React.Ref<HTMLButtonElement>;
}

export function ChatLauncher({ open, onClick, hasUnread, buttonRef }: Props) {
  const reduced = useReducedMotion();

  return (
    <motion.button
      ref={buttonRef}
      type="button"
      onClick={onClick}
      aria-label={open ? 'Close product assistant' : 'Open product assistant'}
      aria-expanded={open}
      aria-controls={open ? 'chat-panel' : undefined}
      className="fixed bottom-5 right-5 z-[var(--z-chat)] flex h-[54px] w-[54px] items-center justify-center rounded-full border border-[rgba(225,224,204,0.2)] bg-[rgba(5,5,5,0.8)] text-[var(--text)] shadow-[var(--shadow-lg)] backdrop-blur-xl transition-colors duration-200 hover:border-[var(--border-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-bright)]"
      whileHover={reduced ? undefined : { y: -1 }}
      whileTap={reduced ? undefined : { scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
    >
      <AnimatePresence mode="wait" initial={false}>
        {open ? (
          <motion.span
            key="close"
            initial={{ rotate: -90, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            exit={{ rotate: 90, opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.15 }}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </motion.span>
        ) : (
          <motion.span
            key="open"
            initial={{ rotate: 90, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            exit={{ rotate: -90, opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.15 }}
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
          </motion.span>
        )}
      </AnimatePresence>

      {hasUnread && !open && (
        <span
          className="absolute right-1 top-1 h-[7px] w-[7px] rounded-full bg-[var(--accent)] ring-2 ring-[var(--bg)]"
          aria-hidden="true"
        />
      )}
    </motion.button>
  );
}
