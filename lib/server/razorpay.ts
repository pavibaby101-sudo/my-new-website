import crypto from 'node:crypto';

/**
 * Razorpay REST helpers. Server-only: RAZORPAY_KEY_SECRET and
 * RAZORPAY_WEBHOOK_SECRET never leave this module.
 */

export interface RazorpayConfig {
  keyId: string;
  keySecret: string;
}

const PLACEHOLDER = /x{4,}|placeholder|your[_-]|secret_here/i;

export function razorpayConfig(): RazorpayConfig | null {
  const keyId = (
    process.env.RAZORPAY_KEY_ID ??
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ??
    ''
  ).trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET ?? '').trim();
  if (!keyId || !keySecret) return null;
  if (PLACEHOLDER.test(keyId) || PLACEHOLDER.test(keySecret)) return null;
  return { keyId, keySecret };
}

/** Public key id the browser checkout may use, or null when not configured. */
export function publicRazorpayKeyId(): string | null {
  const keyId = (
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ??
    process.env.RAZORPAY_KEY_ID ??
    ''
  ).trim();
  if (!keyId || PLACEHOLDER.test(keyId)) return null;
  return keyId;
}

export interface RazorpayOrder {
  id: string;
  amount: number;
  currency: string;
  status: string;
}

/** POST https://api.razorpay.com/v1/orders */
export async function createRazorpayOrder(input: {
  amountPaise: number;
  receipt: string;
  notes: Record<string, string>;
}): Promise<RazorpayOrder> {
  const config = razorpayConfig();
  if (!config) throw new Error('Razorpay is not configured');

  const auth = Buffer.from(`${config.keyId}:${config.keySecret}`).toString('base64');
  const res = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: input.amountPaise,
      currency: 'INR',
      receipt: input.receipt,
      notes: input.notes,
    }),
    cache: 'no-store',
  });

  const payload = (await res.json().catch(() => null)) as
    | (Partial<RazorpayOrder> & { error?: { description?: string } })
    | null;

  if (!res.ok || !payload?.id) {
    const detail = payload?.error?.description ?? `Razorpay order failed (${res.status})`;
    throw new Error(detail);
  }

  return {
    id: payload.id,
    amount: typeof payload.amount === 'number' ? payload.amount : input.amountPaise,
    currency: payload.currency ?? 'INR',
    status: payload.status ?? 'created',
  };
}

function safeEqualHex(a: string, b: string): boolean {
  const ab = Buffer.from(a, 'utf8');
  const bb = Buffer.from(b, 'utf8');
  if (ab.length !== bb.length) return false;
  try {
    return crypto.timingSafeEqual(ab, bb);
  } catch {
    return false;
  }
}

/** HMAC SHA256 of `${order_id}|${payment_id}` with the key secret. */
export function verifyPaymentSignature(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  signature: string,
): boolean {
  const config = razorpayConfig();
  if (!config || !signature) return false;
  const expected = crypto
    .createHmac('sha256', config.keySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');
  return safeEqualHex(expected, signature);
}

/** HMAC SHA256 of the raw webhook body with RAZORPAY_WEBHOOK_SECRET. */
export function verifyWebhookSignature(rawBody: string, signature: string | null): boolean {
  const secret = (process.env.RAZORPAY_WEBHOOK_SECRET ?? '').trim();
  if (!secret || !signature || PLACEHOLDER.test(secret)) return false;
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  return safeEqualHex(expected, signature);
}
