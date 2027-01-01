import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type Tone = 'neutral' | 'accent' | 'cool';

const TONES: Record<Tone, string> = {
  neutral: 'border-[var(--border-strong)] text-[var(--text-secondary)]',
  accent: 'border-[var(--border-accent)] text-[var(--accent)]',
  cool: 'border-[var(--border-strong)] bg-[rgba(225,224,204,0.06)] text-[var(--text)]',
};

function Badge({
  children,
  className,
  tone = 'neutral',
}: {
  children: ReactNode;
  className?: string;
  tone?: Tone;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[9.5px] uppercase leading-none tracking-[0.16em]',
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export { Badge };
