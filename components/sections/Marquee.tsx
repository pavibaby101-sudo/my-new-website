'use client';

import { motion } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const ITEMS = [
  'Instant digital delivery',
  'Razorpay · UPI · Cards',
  'Lifetime access',
  'Free updates',
  'One-time payment',
  'No subscription',
  'Works on any device',
];

export function Marquee() {
  const reduced = useReducedMotion();
  const row = [...ITEMS, ...ITEMS];

  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden border-y border-[var(--border)] py-4"
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-[var(--bg)] to-transparent md:w-32" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-[var(--bg)] to-transparent md:w-32" />

      <motion.div
        className="flex w-max items-center gap-6"
        animate={reduced ? undefined : { x: ['0%', '-50%'] }}
        transition={
          reduced ? undefined : { duration: 34, ease: 'linear', repeat: Infinity }
        }
      >
        {row.map((item, i) => (
          <span
            key={`${item}-${i}`}
            className="flex items-center gap-6 whitespace-nowrap font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--text-muted)]"
          >
            {item}
            <span className="h-1 w-1 shrink-0 rotate-45 bg-[var(--accent)]" />
          </span>
        ))}
      </motion.div>
    </div>
  );
}
