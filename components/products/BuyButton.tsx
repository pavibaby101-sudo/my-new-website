'use client';

import Link from 'next/link';
import type { MouseEventHandler } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { formatInr } from '@/lib/format';
import { cn } from '@/lib/cn';

interface Props {
  slug: string;
  productName: string;
  priceInr: number;
  className?: string;
  /** Optional click interceptor (homepage cards use it for the ink transition). */
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}

/**
 * Card-level Buy now pill. A plain link to the product's own landing page
 * (/product/[slug]) — it never creates an order or opens Razorpay. The
 * burn-to-checkout flow lives only on the BUY NOW button inside that landing
 * page.
 */
export function BuyButton({ slug, productName, priceInr, className, onClick }: Props) {
  return (
    <Link
      href={`/product/${slug}`}
      onClick={onClick}
      aria-label={`Buy ${productName} for ${formatInr(priceInr)}`}
      className={cn(
        'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-[var(--primary)] px-3.5 text-[12.5px] font-semibold tracking-[-0.01em] text-[var(--primary-foreground)] transition-[background-color,transform] duration-200 hover:bg-[var(--accent-bright)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-bright)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]',
        className,
      )}
    >
      <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />
      Buy now
    </Link>
  );
}

/** Small check icon used where a "done" state is rendered inline. */
export function BuyDoneIcon() {
  return <Check className="h-3.5 w-3.5" strokeWidth={2.6} aria-hidden="true" />;
}
