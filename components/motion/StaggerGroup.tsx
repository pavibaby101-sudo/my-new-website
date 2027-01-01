'use client';

import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { IN_VIEW } from '@/lib/motion';
import { staggerContainer } from './variants';
import { cn } from '@/lib/cn';

interface StaggerGroupProps {
  children: ReactNode;
  className?: string;
}

/** Container whose direct `motion` children inherit the stagger timeline. */
export function StaggerGroup({ children, className }: StaggerGroupProps) {
  return (
    <motion.div
      className={cn(className)}
      variants={staggerContainer}
      initial="hidden"
      whileInView="visible"
      viewport={IN_VIEW}
    >
      {children}
    </motion.div>
  );
}
