'use client';

import { useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import type { ChatMessage } from '@/lib/types';
import { bubbleIn } from '@/components/motion/variants';
import { cn } from '@/lib/cn';
import { TypewriterText } from './TypewriterText';

const URL_RE = /(https?:\/\/[^\s<>"']+)/g;

function renderContent(content: string, isUser: boolean) {
  return content.split(URL_RE).map((part, i) => {
    if (/^https?:\/\//.test(part)) {
      return (
        <a
          key={i}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            'underline underline-offset-2',
            isUser
              ? 'text-[var(--primary-foreground)] hover:opacity-70'
              : 'text-[var(--text)] hover:text-[var(--accent-bright)]',
          )}
        >
          {part}
        </a>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

interface Props {
  message: ChatMessage;
  animate?: boolean;
  onProgress?: () => void;
  onComplete?: (id: string) => void;
}

export function ChatBubble({ message, animate = false, onProgress, onComplete }: Props) {
  const isUser = message.role === 'user';
  const shouldType = !isUser && animate;
  const [done, setDone] = useState(!shouldType);

  const handleComplete = useCallback(() => {
    setDone(true);
    onComplete?.(message.id);
  }, [message.id, onComplete]);

  const typing = shouldType && !done;

  return (
    <motion.div
      variants={bubbleIn}
      initial="hidden"
      animate="visible"
      layout="position"
      className={cn(
        'max-w-[85%] whitespace-pre-wrap break-words rounded-[10px] px-3.5 py-2.5 text-[13px] leading-[1.5]',
        isUser
          ? 'ml-auto rounded-br-[4px] bg-[var(--primary)] text-[var(--primary-foreground)]'
          : 'mr-auto rounded-bl-[4px] border border-[var(--border)] bg-[rgba(225,224,204,0.06)] text-[var(--text)]',
      )}
    >
      {typing ? (
        <TypewriterText
          text={message.content}
          animate
          onProgress={onProgress}
          onComplete={handleComplete}
        />
      ) : (
        renderContent(message.content, isUser)
      )}
    </motion.div>
  );
}
