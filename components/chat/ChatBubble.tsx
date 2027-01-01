'use client';

import { motion } from 'framer-motion';
import type { ChatMessage } from '@/lib/types';
import { bubbleIn } from '@/components/motion/variants';
import { cn } from '@/lib/cn';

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

export function ChatBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user';

  return (
    <motion.div
      variants={bubbleIn}
      initial="hidden"
      animate="visible"
      layout="position"
      className={cn(
        'max-w-[85%] whitespace-pre-wrap break-words rounded-[10px] px-3.5 py-2.5 text-[13px] leading-relaxed',
        isUser
          ? 'ml-auto rounded-br-[4px] bg-[var(--primary)] text-[var(--primary-foreground)]'
          : 'mr-auto rounded-bl-[4px] border border-[var(--border)] bg-[rgba(225,224,204,0.06)] text-[var(--text)]',
      )}
    >
      {renderContent(message.content, isUser)}
    </motion.div>
  );
}
