'use client';

import { useEffect } from 'react';
import { animate, motion, useMotionValue, useTransform } from 'framer-motion';
import { formatInr } from '@/lib/format';
import { EASE } from '@/lib/motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/cn';

interface Props {
  priceInr: number;
  className?: string;
}

export function ProductPrice({ priceInr, className }: Props) {
  const reduced = useReducedMotion();
  const mv = useMotionValue(priceInr);
  const text = useTransform(mv, (v) => formatInr(Math.round(v)));

  useEffect(() => {
    if (reduced) {
      mv.set(priceInr);
      return;
    }
    mv.set(0);
    const controls = animate(mv, priceInr, { duration: 1.2, ease: EASE.outExpo });
    return () => controls.stop();
  }, [priceInr, mv, reduced]);

  return (
    <span
      className={cn(
        'font-semibold tabular-nums tracking-[-0.02em] text-[var(--text)] text-[22px] leading-none',
        className,
      )}
    >
      <motion.span>{text}</motion.span>
    </span>
  );
}
