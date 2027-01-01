'use client';

import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { IN_VIEW } from '@/lib/motion';
import { fadeUp } from './variants';
import { cn } from '@/lib/cn';

interface RevealProps {
  children: ReactNode;
  className?: string;
}

/** Single element that rises into place the first time it enters view. */
export function Reveal({ children, className }: RevealProps) {
  return (
    <motion.div
      className={cn(className)}
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={IN_VIEW}
    >
      {children}
    </motion.div>
  );
}
