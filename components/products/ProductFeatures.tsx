import { cn } from '@/lib/cn';

interface Props {
  features: string[];
  max?: number;
  className?: string;
}

export function ProductFeatures({ features, max, className }: Props) {
  const list = typeof max === 'number' ? features.slice(0, max) : features;

  return (
    <ol className={cn('border-t border-[var(--border)]', className)}>
      {list.map((feature, index) => (
        <li
          key={feature}
          className="flex items-baseline gap-3 border-b border-[var(--border)] py-2.5 text-[12.5px] leading-snug text-[var(--text-secondary)]"
        >
          <span className="shrink-0 font-mono text-[10px] tabular-nums tracking-[0.1em] text-[var(--text-muted)]">
            {String(index + 1).padStart(2, '0')}
          </span>
          <span className="min-w-0">{feature}</span>
        </li>
      ))}
    </ol>
  );
}
