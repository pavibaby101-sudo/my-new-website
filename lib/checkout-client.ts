/** Browser-side checkout helpers. No secrets live here. */

export interface CreateOrderResponse {
  orderId: string;
  internalOrderId: string;
  amount: number;
  currency: string;
  keyId: string | null;
  checkoutUrl: string;
  mode?: 'razorpay' | 'local';
}

export interface CreateOrderInput {
  productId: string;
  editionName?: string;
  licenseLabel?: string;
}

export async function createOrderRequest(input: CreateOrderInput): Promise<CreateOrderResponse> {
  const res = await fetch('/api/payment/create-order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  const data = (await res.json().catch(() => null)) as
    | (Partial<CreateOrderResponse> & { error?: string })
    | null;

  if (!res.ok || !data?.orderId || !data.checkoutUrl) {
    throw new Error(data?.error ?? 'Could not start checkout. Try again.');
  }

  return {
    orderId: data.orderId,
    internalOrderId: data.internalOrderId ?? '',
    amount: data.amount ?? 0,
    currency: data.currency ?? 'INR',
    keyId: data.keyId ?? null,
    checkoutUrl: data.checkoutUrl,
    mode: data.mode,
  };
}

export interface OrderSummary {
  orderId: string;
  internalOrderId: string;
  productId: string;
  productSlug: string;
  productName: string;
  editionName: string;
  licenseLabel: string;
  amountPaise: number;
  currency: string;
  status: 'created' | 'paid' | 'failed' | 'refunded';
  customerEmail?: string;
  downloadToken?: string;
}

export async function fetchOrderSummary(orderId: string): Promise<OrderSummary | null> {
  const res = await fetch(`/api/payment/order/${encodeURIComponent(orderId)}`, {
    cache: 'no-store',
  });
  if (!res.ok) return null;
  return (await res.json()) as OrderSummary;
}

export interface VerifyResponse {
  verified: boolean;
  alreadyPaid?: boolean;
  downloadToken?: string;
  redirectUrl?: string;
  error?: string;
}

export async function verifyPayment(payload: {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
}): Promise<VerifyResponse> {
  const res = await fetch('/api/payment/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = (await res.json().catch(() => null)) as VerifyResponse | null;
  return data ?? { verified: false, error: 'Verification failed' };
}

/* ---------- Razorpay Checkout script ---------- */

export interface RazorpaySuccess {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description?: string;
  order_id: string;
  prefill?: { name?: string; email?: string; contact?: string };
  notes?: Record<string, string>;
  theme?: { color?: string };
  handler: (response: RazorpaySuccess) => void;
  modal?: { ondismiss?: () => void };
}

export interface RazorpayInstance {
  open: () => void;
  on: (event: string, cb: (payload: unknown) => void) => void;
  close?: () => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

const RAZORPAY_SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js';
let scriptPromise: Promise<boolean> | null = null;

export function loadRazorpayCheckout(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise<boolean>((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${RAZORPAY_SCRIPT}"]`,
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(true), { once: true });
      existing.addEventListener('error', () => resolve(false), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = RAZORPAY_SCRIPT;
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      scriptPromise = null;
      resolve(false);
    };
    document.body.appendChild(script);
  });

  return scriptPromise;
}
