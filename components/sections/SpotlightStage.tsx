'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import type { Product } from '@/lib/types';
import { DURATION, EASE } from '@/lib/motion';
import { cn } from '@/lib/cn';
import { Badge } from '@/components/ui/Badge';
import { BuyButton } from '@/components/products/BuyButton';
import { ProductCover } from '@/components/products/ProductCover';
import { ProductFeatures } from '@/components/products/ProductFeatures';
import { ProductPrice } from '@/components/products/ProductPrice';
import { fadeUp } from '@/components/motion/variants';

function pad(n: number) {
  return String(n).padStart(2, '0');
}

export function SpotlightStage({ products }: { products: Product[] }) {
  const [activeId, setActiveId] = useState(products[0]?.id ?? '');
  const tabsRef = useRef<Array<HTMLButtonElement | null>>([]);
  const active = products.find((p) => p.id === activeId) ?? products[0];

  if (!active) return null;

  const activeIndex = Math.max(
    0,
    products.findIndex((p) => p.id === active.id),
  );

  const onKeyDown = (e: React.KeyboardEvent, index: number) => {
    const count = products.length;
    let next = -1;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (index + 1) % count;
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (index - 1 + count) % count;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = count - 1;
    if (next >= 0) {
      e.preventDefault();
      const target = products[next];
      if (!target) return;
      setActiveId(target.id);
      tabsRef.current[next]?.focus();
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-12">
      <div
        role="tablist"
        aria-label="Products in the spotlight"
        aria-orientation="vertical"
        className="flex flex-col"
      >
        {products.map((product, index) => {
          const selected = product.id === active.id;
          return (
            <button
              key={product.id}
              ref={(el) => {
                tabsRef.current[index] = el;
              }}
              type="button"
              role="tab"
              id={`spotlight-tab-${product.id}`}
              aria-selected={selected}
              aria-controls="spotlight-panel"
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveId(product.id)}
              onKeyDown={(e) => onKeyDown(e, index)}
              className={cn(
                'relative flex w-full items-center justify-between gap-4 border-t border-[var(--border)] px-4 py-4 text-left transition-colors duration-300',
                index === products.length - 1 && 'border-b',
                selected
                  ? 'text-[var(--text)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]',
              )}
            >
              {selected && (
                <motion.span
                  layoutId="spotlight-marker"
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 w-[2px] bg-[var(--accent)]"
                  transition={{ duration: DURATION.fast, ease: EASE.outExpo }}
                />
              )}
              <span className="text-[17px] font-medium leading-tight tracking-[-0.02em]">
                {product.name}
              </span>
              <span
                className={cn(
                  'font-mono text-[10px] tracking-[0.14em]',
                  selected ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]',
                )}
              >
                {pad(index + 1)}
              </span>
            </button>
          );
        })}
      </div>

      <div
        id="spotlight-panel"
        role="tabpanel"
        aria-labelledby={`spotlight-tab-${active.id}`}
        className="min-w-0"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active.id}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            exit={{ opacity: 0, y: -10, transition: { duration: DURATION.fast, ease: EASE.inOut } }}
            className="grid min-h-[420px] overflow-hidden rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-card)] md:grid-cols-[minmax(0,420px)_minmax(0,1fr)]"
          >
            <div className="relative aspect-[3/2] border-b border-[var(--border)] bg-[#080808] md:aspect-auto md:min-h-[360px] md:border-b-0 md:border-r">
              <ProductCover product={active} className="absolute inset-0" />
            </div>

            <div className="flex min-w-0 flex-col p-6 md:p-8">
              <div className="flex min-h-[22px] items-center justify-between gap-3">
                {active.badge ? (
                  active.badge === 'New' ? (
                    <Badge tone="neutral">New</Badge>
                  ) : (
                    <Badge tone="accent">{active.badge}</Badge>
                  )
                ) : null}
                <span className="ml-auto font-mono text-[10px] tracking-[0.14em] text-[var(--text-muted)]">
                  {pad(activeIndex + 1)}
                </span>
              </div>

              <h3 className="mt-3 text-[28px] font-medium leading-[1.12] tracking-[-0.03em] text-[var(--text)]">
                {active.name}
              </h3>
              <p className="mt-2.5 text-[13.5px] leading-[1.6] text-[var(--text-secondary)]">
                {active.description}
              </p>

              <ProductFeatures features={active.features} max={3} className="mt-4" />

              <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-6">
                <ProductPrice priceInr={active.priceInr} />
                <div className="flex flex-wrap items-center gap-5">
                  <Link
                    href={`/product/${active.slug}`}
                    className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--text-muted)] transition-colors duration-300 hover:text-[var(--text)]"
                  >
                    View details
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <BuyButton productId={active.id} productName={active.name} priceInr={active.priceInr} />
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
