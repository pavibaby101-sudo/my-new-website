import { cn } from '@/lib/cn';
import { MiniBook } from './MiniBook';

/**
 * Card cover: a dark studio backdrop with the product's procedural 3D book.
 * No stock images, no flat colour bars — the book itself is the artwork, and
 * its colours come from the product row (cover_bg / cover_ink).
 */
export function ProductCover({
  product,
  className,
}: {
  product: {
    name: string;
    subtitle?: string;
    format?: string;
    coverBg: string;
    coverInk: string;
    coverImage?: string;
  };
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn('relative h-full w-full overflow-hidden', className)}
      style={{
        background: `radial-gradient(80% 90% at 50% 12%, color-mix(in srgb, ${product.coverInk} 9%, transparent), transparent 70%), linear-gradient(180deg, #0b0b0a 0%, #070706 100%)`,
      }}
    >
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-40" />
      <div className="absolute inset-0 flex items-center justify-center pb-1 pt-3">
        <div className="w-[min(42%,148px)] min-w-[74px]">
          <MiniBook
            title={product.name}
            subtitle={product.subtitle}
            format={product.format}
            coverBg={product.coverBg}
            coverInk={product.coverInk}
            coverSrc={product.coverImage || undefined}
          />
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/35 to-transparent" />
    </div>
  );
}
