'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

import { createOrderRequest } from '@/lib/checkout-client';

export type BurnCheckoutPhase = 'idle' | 'burning' | 'navigating' | 'error';

export interface BurnCheckoutPayload {
  productId: string;
  editionName?: string;
  licenseLabel?: string;
}

export interface BurnCheckoutOrder {
  orderId: string;
  checkoutUrl: string;
}

export type CreateBurnOrder = (payload: BurnCheckoutPayload) => Promise<BurnCheckoutOrder>;

/** Burn progress at which the route changes: the page is mostly gone, the after panel is up. */
const NAVIGATE_AT = 0.82;
export const BURN_ERROR_MESSAGE = 'Could not start checkout. Try again.';

/**
 * Click-to-burn checkout flow shared by every buy button.
 *
 * 1. `startCheckout` flips the burn on and fires the order request in parallel.
 * 2. `onProgress` watches the burn; once it crosses NAVIGATE_AT and the order is
 *    in hand, it routes to the checkout page. If the order is slower than the
 *    fire, the after panel holds its spinner until the order resolves.
 * 3. If the order fails at any point, the burn reverses (setBurned(false)) and
 *    the caller gets `false` back to show the error.
 */
export function useBurnCheckout(submit: CreateBurnOrder = createOrderRequest) {
  const router = useRouter();

  const [burned, setBurned] = useState(false);
  const [phase, setPhase] = useState<BurnCheckoutPhase>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const phaseRef = useRef<BurnCheckoutPhase>('idle');
  const orderRef = useRef<BurnCheckoutOrder | null>(null);
  const progressRef = useRef(0);
  const navigatedRef = useRef(false);
  const mountedRef = useRef(true);
  const settleRef = useRef<((ok: boolean) => void) | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      navigatedRef.current = true;
      settleRef.current?.(false);
      settleRef.current = null;
    };
  }, []);

  const settle = useCallback((ok: boolean) => {
    settleRef.current?.(ok);
    settleRef.current = null;
  }, []);

  const navigate = useCallback(() => {
    const order = orderRef.current;
    if (!order || navigatedRef.current) return;
    navigatedRef.current = true;
    phaseRef.current = 'navigating';
    setPhase('navigating');
    settle(true);
    router.push(order.checkoutUrl || `/checkout/${order.orderId}`);
  }, [router, settle]);

  /** Feed BurnConfirm's onProgress straight in here. */
  const onProgress = useCallback(
    (p: number) => {
      progressRef.current = p;
      if (p >= NAVIGATE_AT && orderRef.current) navigate();
    },
    [navigate],
  );

  const fail = useCallback(
    (message: string) => {
      phaseRef.current = 'error';
      setPhase('error');
      setErrorMsg(message);
      setBurned(false);
      orderRef.current = null;
      settle(false);
    },
    [settle],
  );

  /**
   * Start the burn + order. Resolves true once the route change is committed,
   * false if the order failed or the caller unmounted. Repeated clicks while a
   * burn / navigation is in flight are ignored.
   */
  const startCheckout = useCallback(
    (payload: BurnCheckoutPayload): Promise<boolean> => {
      if (phaseRef.current === 'burning' || phaseRef.current === 'navigating') {
        return Promise.resolve(false);
      }
      setErrorMsg(null);
      orderRef.current = null;
      progressRef.current = 0;
      navigatedRef.current = false;
      phaseRef.current = 'burning';
      setPhase('burning');
      setBurned(true);

      return new Promise<boolean>((resolve) => {
        settleRef.current = resolve;
        submit(payload)
          .then((order) => {
            if (!mountedRef.current || navigatedRef.current) return;
            if (!order?.orderId) {
              fail(BURN_ERROR_MESSAGE);
              return;
            }
            orderRef.current = order;
            if (progressRef.current >= NAVIGATE_AT) navigate();
          })
          .catch((err: unknown) => {
            if (!mountedRef.current) return;
            const message =
              err instanceof Error && err.message ? err.message : BURN_ERROR_MESSAGE;
            fail(message);
          });
      });
    },
    [submit, fail, navigate],
  );

  return { burned, phase, errorMsg, startCheckout, onProgress };
}
