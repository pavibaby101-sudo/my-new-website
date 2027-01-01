'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import type { ReactNode, Ref } from 'react';
import { useMagnetic } from '@/hooks/useMagnetic';
import { cn } from '@/lib/cn';

const BASE =
  'inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-[-0.01em] transition-[background-color,border-color,color] duration-200 ease-[var(--ease-out-expo)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-bright)]';

const VARIANTS = {
  primary: 'bg-primary text-black hover:bg-[var(--accent-bright)]',
  ghost:
    'border border-[var(--border-strong)] bg-transparent text-[var(--text)] hover:border-[var(--border-accent)] hover:bg-[var(--bg-card-hover)]',
} as const;

const SIZES = {
  md: 'h-11 px-5 text-[13.5px]',
  lg: 'h-[50px] px-6 text-[14.5px]',
} as const;

interface Props {
  href: string;
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
  children: ReactNode;
  external?: boolean;
}

export function MagneticButton({ href, variant = 'primary', size = 'md', children, external }: Props) {
  const { ref, x, y, onPointerMove, onPointerLeave } = useMagnetic(0.22);
  const classes = cn(BASE, SIZES[size], VARIANTS[variant]);

  return (
    <motion.div
      style={{ x, y }}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className="inline-block"
    >
      {external ? (
        <a
          ref={ref as Ref<HTMLAnchorElement>}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={classes}
        >
          {children}
        </a>
      ) : (
        <Link ref={ref as Ref<HTMLAnchorElement>} href={href} className={classes}>
          {children}
        </Link>
      )}
    </motion.div>
  );
}
