'use client';

import { motion } from 'framer-motion';
import type { Product } from '@/lib/types';
import { Reveal } from '@/components/motion/Reveal';
import { IN_VIEW } from '@/lib/motion';
import { staggerContainer } from '@/components/motion/variants';
import { ProductCard, type CardSize } from './ProductCard';

/** The editorial spread: one featured, three small, one full-width. */
function layoutFor(index: number, total: number): CardSize {
  if (index === 0 && total > 1) return 'featured';
  if (index === total - 1 && total > 3) return 'wide';
  return 'small';
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <section id="products" className="relative border-t border-[var(--border)] py-24 md:py-32">
      <div className="container-x">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
                The shelf / {String(products.length).padStart(2, '0')} digital products
              </p>
              <h2 className="mt-3 text-h2 font-medium tracking-[-0.035em] text-[var(--text)]">
                The shelf.
              </h2>
              <p className="measure mt-3 max-w-[560px] text-[15px] leading-relaxed text-[var(--text-secondary)]">
                Hand-built, small enough to read the docs for, and ready to download the second
                you check out.
              </p>
            </div>
          </div>
        </Reveal>

        {products.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-8 text-center text-[15px] text-[var(--text-secondary)]">
            The shelf is being restocked. Check back shortly.
          </div>
        ) : (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={IN_VIEW}
            className="mt-12 grid grid-cols-1 items-stretch gap-5 md:grid-cols-12"
          >
            {products.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                size={layoutFor(index, products.length)}
              />
            ))}
          </motion.div>
        )}
      </div>
    </section>
  );
}
