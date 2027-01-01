'use client';

import { motion } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export function TypingDots() {
  const reduced = useReducedMotion();

  return (
    <span role="status" className="flex items-center gap-1" aria-label="Assistant is typing">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="block h-1.5 w-1.5 rounded-full bg-[var(--text)]"
          animate={reduced ? { opacity: 0.55 } : { y: [0, -4, 0], opacity: [0.4, 0.7, 0.4] }}
          transition={
            reduced
              ? { duration: 0 }
              : { duration: 1, repeat: Infinity, delay: i * 0.15 }
          }
        />
      ))}
    </span>
  );
}
