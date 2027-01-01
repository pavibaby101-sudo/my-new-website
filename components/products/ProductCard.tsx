'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import type { MouseEvent, ReactNode } from 'react';
import type { Product } from '@/lib/types';
import { cn } from '@/lib/cn';
import { cardIn } from '@/components/motion/variants';
import { useInkTransition } from '@/components/motion/InkTransitionProvider';
import { Badge } from '@/components/ui/Badge';
import { BuyButton } from './BuyButton';
import { ProductCover } from './ProductCover';
import { ProductFeatures } from './ProductFeatures';
import { ProductPrice } from './ProductPrice';

export type CardSize = 'featured' | 'wide' | 'small';

const KIND: Record<string, string> = {
  'ship-faster-ebook': 'EBOOK',
  'ui-kit-pro': 'UI KIT',
  'notion-productivity-os': 'TEMPLATE',
  'lightroom-preset-pack': 'PRESETS',
  'icon-library-2000': 'ICONS',
  'video-lut-pack': 'LUTS',
};

const CARD = [
  'group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border)]',
  'bg-[var(--bg-card)] shadow-[inset_0_1px_0_rgba(225,224,204,0.05)]',
  'transition-colors duration-300 hover:border-[var(--border-accent)]',
].join(' ');

const HOVER_LIFT = { y: -4, transition: { type: 'spring', stiffness: 320, damping: 28 } } as const;

const ART =
  'relative block shrink-0 overflow-hidden border-b border-[var(--border)] bg-[#080808]';

function BadgeTag({ product }: { product: Product }) {
  if (!product.badge) return null;
  return <Badge tone={product.badge === 'New' ? 'cool' : 'accent'}>{product.badge}</Badge>;
}

function Meta({ product }: { product: Product }) {
  return (
    <div className="flex items-center gap-2.5">
      <BadgeTag product={product} />
      <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
        {KIND[product.slug] ?? 'DIGITAL'}
      </span>
      <span className="ml-auto font-mono text-[10px] tabular-nums tracking-[0.12em] text-[var(--text-muted)]">
        {String(product.sortOrder).padStart(2, '0')}
      </span>
    </div>
  );
}

function Name({
  product,
  className,
  children,
}: {
  product: Product;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <h3 className={cn('font-medium tracking-[-0.03em]', className)}>
      <Link
        href={`/product/${product.slug}`}
        className="text-[var(--text)] transition-colors duration-200 hover:text-[var(--accent-bright)]"
      >
        {children ?? product.name}
      </Link>
    </h3>
  );
}

interface Props {
  product: Product;
  size?: CardSize;
}

export function ProductCard({ product, size = 'small' }: Props) {
  const { runInkNavigate } = useInkTransition();

  // Homepage shelf only: Buy now plays the ink transition into the product
  // landing page. preventDefault stops the Link's own navigation from firing.
  const handleBuyNow = (e: MouseEvent<HTMLElement>, slug: string) => {
    e.preventDefault();
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX || rect.left + rect.width / 2;
    const y = e.clientY || rect.top + rect.height / 2;
    runInkNavigate(`/product/${slug}`, { x, y });
  };

  if (size === 'featured') {
    return (
      <motion.article
        variants={cardIn}
        whileHover={HOVER_LIFT}
        className={cn(CARD, 'md:col-span-8 md:min-h-[420px] md:flex-row')}
      >
        <Link
          href={`/product/${product.slug}`}
          aria-label={product.name}
          className={cn(ART, 'h-[248px] md:h-auto md:w-1/2 md:border-b-0 md:border-r')}
        >
          <ProductCover product={product} />
        </Link>

        <div className="flex min-w-0 flex-1 flex-col p-6 md:p-7">
          <Meta product={product} />

          <Name
            product={product}
            className="mt-4 text-[28px] leading-[1.08] tracking-[-0.02em] md:text-[31px]"
          />

          <p className="mt-3 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
            {product.description}
          </p>

          <ProductFeatures features={product.features} max={3} className="mt-6" />

          <div className="mt-auto flex items-end justify-between gap-4 pt-6">
            <ProductPrice priceInr={product.priceInr} className="text-[26px]" />
            <BuyButton
              slug={product.slug}
              productName={product.name}
              priceInr={product.priceInr}
              className="h-10 px-4 text-[13px]"
              onClick={(e) => handleBuyNow(e, product.slug)}
            />
          </div>
        </div>
      </motion.article>
    );
  }

  if (size === 'wide') {
    return (
      <motion.article variants={cardIn} whileHover={HOVER_LIFT} className={cn(CARD, 'md:col-span-12')}>
        <div className="flex min-w-0 flex-col lg:flex-row lg:items-stretch">
          <Link
            href={`/product/${product.slug}`}
            aria-label={product.name}
            className={cn(
              ART,
              'h-[150px] border-b lg:h-auto lg:w-[340px] lg:border-b-0 lg:border-r',
            )}
          >
            <ProductCover product={product} />
          </Link>

          <div className="flex min-w-0 flex-1 flex-col gap-6 p-6 md:p-7 lg:flex-row lg:items-center lg:gap-8">
            <div className="min-w-0 lg:flex-1">
              <Meta product={product} />
              <Name
                product={product}
                className="mt-3 text-[24px] leading-[1.1] tracking-[-0.015em]"
              />
              <p className="mt-2 max-w-[44ch] text-[13px] leading-relaxed text-[var(--text-secondary)]">
                {product.description}
              </p>
            </div>

            <div className="min-w-0 lg:w-[290px] xl:w-[330px]">
              <ProductFeatures features={product.features} max={3} />
            </div>

            <div className="flex items-center justify-between gap-4 lg:flex-col lg:items-end lg:gap-3">
              <ProductPrice priceInr={product.priceInr} />
              <BuyButton
                slug={product.slug}
                productName={product.name}
                priceInr={product.priceInr}
                className="h-10 px-4 text-[13px]"
                onClick={(e) => handleBuyNow(e, product.slug)}
              />
            </div>
          </div>
        </div>
      </motion.article>
    );
  }

  return (
    <motion.article variants={cardIn} whileHover={HOVER_LIFT} className={cn(CARD, 'md:col-span-4')}>
      <Link
        href={`/product/${product.slug}`}
        aria-label={product.name}
        className={cn(ART, 'h-[150px] md:h-[170px]')}
      >
        <ProductCover product={product} />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col p-5">
        <Meta product={product} />
        <Name
          product={product}
          className="mt-3 text-[21px] leading-[1.12] tracking-[-0.012em]"
        />
        <p className="mt-2 line-clamp-2 text-[12.5px] leading-relaxed text-[var(--text-secondary)]">
          {product.description}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <ProductPrice priceInr={product.priceInr} />
          <BuyButton
            slug={product.slug}
            productName={product.name}
            priceInr={product.priceInr}
            onClick={(e) => handleBuyNow(e, product.slug)}
          />
        </div>
      </div>
    </motion.article>
  );
}
