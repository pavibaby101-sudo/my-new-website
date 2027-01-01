'use client';

import { useRef } from 'react';
import { Spinner } from '@/components/ui/Spinner';
import { ArrowRight, Check } from 'lucide-react';
import { formatInr } from '@/lib/format';
import { cn } from '@/lib/cn';
import { BurnCheckoutTransition } from '@/components/motion/BurnCheckoutTransition';
import { useBurnCheckout } from '@/hooks/useBurnCheckout';

interface Props {
  productId: string;
  productName: string;
  priceInr: number;
  className?: string;
}

/**
 * Card-level Buy now pill. Uses the shared click-to-burn checkout: the WebGL
 * fire eats the page from this button's centre while the Razorpay order is
 * created in parallel, then routes to /checkout/[orderId]. On failure the burn
 * reverses and a toast explains.
 */
export function BuyButton({ productId, productName, priceInr, className }: Props) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const burn = useBurnCheckout();
  const busy = burn.phase === 'burning' || burn.phase === 'navigating';

  const onClick = () => {
    void burn.startCheckout({ productId });
  };

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        onClick={onClick}
        disabled={busy}
        aria-busy={busy}
        aria-label={`Buy ${productName} for ${formatInr(priceInr)}`}
        className={cn(
          'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-[var(--primary)] px-3.5 text-[12.5px] font-semibold tracking-[-0.01em] text-[var(--primary-foreground)] transition-[background-color,transform] duration-200 hover:bg-[var(--accent-bright)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-bright)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)] disabled:opacity-80',
          className,
        )}
      >
        {busy ? <Spinner className="h-3.5 w-3.5" /> : <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />}
        {busy ? 'Opening…' : 'Buy now'}
      </button>

      <BurnCheckoutTransition
        overlay
        burned={burn.burned}
        originRef={btnRef}
        onProgress={burn.onProgress}
      />

      {burn.phase === 'error' && burn.errorMsg ? (
        <div role="status" aria-live="polite" className="dp-toast fixed bottom-6 left-1/2 z-[110]">
          <span className="block h-1.5 w-1.5 shrink-0 rounded-full bg-[#e8a08c]" aria-hidden="true" />
          <span>{burn.errorMsg}</span>
        </div>
      ) : null}
    </>
  );
}

/** Small check icon used where a "done" state is rendered inline. */
export function BuyDoneIcon() {
  return <Check className="h-3.5 w-3.5" strokeWidth={2.6} aria-hidden="true" />;
}
