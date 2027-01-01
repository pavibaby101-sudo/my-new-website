import { cn } from '@/lib/cn';
import type { CardSize } from './ProductCard';

const CARD = 'overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-card)]';

function Lines({ count }: { count: number }) {
  return (
    <div className="mt-4 space-y-2.5">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton h-3.5" style={{ width: `${92 - i * 14}%` }} />
      ))}
    </div>
  );
}

export function ProductCardSkeleton({ size = 'small' }: { size?: CardSize }) {
  if (size === 'featured') {
    return (
      <div className={cn(CARD, 'flex flex-col md:col-span-8 md:min-h-[420px] md:flex-row')}>
        <div className="skeleton h-[248px] rounded-none md:h-auto md:w-1/2" />
        <div className="flex flex-1 flex-col p-6 md:p-7">
          <div className="skeleton h-4 w-28" />
          <div className="skeleton mt-5 h-8 w-3/5" />
          <div className="skeleton mt-4 h-4 w-full" />
          <div className="skeleton mt-2 h-4 w-4/5" />
          <Lines count={3} />
          <div className="mt-auto flex items-center justify-between pt-7">
            <div className="skeleton h-7 w-20" />
            <div className="skeleton h-10 w-28 rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  if (size === 'wide') {
    return (
      <div className={cn(CARD, 'flex flex-col md:col-span-12 lg:flex-row')}>
        <div className="skeleton h-[150px] rounded-none lg:h-auto lg:w-[340px]" />
        <div className="flex flex-1 flex-col gap-6 p-6 md:p-7 lg:flex-row lg:items-center lg:gap-8">
          <div className="lg:flex-1">
            <div className="skeleton h-4 w-24" />
            <div className="skeleton mt-4 h-6 w-2/3" />
            <div className="skeleton mt-3 h-4 w-full" />
          </div>
          <div className="space-y-2.5 lg:w-[290px] xl:w-[330px]">
            <div className="skeleton h-3.5 w-full" />
            <div className="skeleton h-3.5 w-5/6" />
            <div className="skeleton h-3.5 w-full" />
          </div>
          <div className="flex items-center justify-between lg:flex-col lg:items-end lg:gap-3">
            <div className="skeleton h-7 w-16" />
            <div className="skeleton h-10 w-24 rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn(CARD, 'flex flex-col md:col-span-4')}>
      <div className="skeleton h-[150px] rounded-none md:h-[158px]" />
      <div className="flex flex-1 flex-col p-5">
        <div className="skeleton h-4 w-24" />
        <div className="skeleton mt-4 h-6 w-3/4" />
        <div className="skeleton mt-3 h-4 w-full" />
        <div className="skeleton mt-2 h-4 w-2/3" />
        <div className="mt-auto flex items-center justify-between pt-6">
          <div className="skeleton h-6 w-16" />
          <div className="skeleton h-9 w-24 rounded-full" />
        </div>
      </div>
    </div>
  );
}
