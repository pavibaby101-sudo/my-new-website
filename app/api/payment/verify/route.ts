import { NextResponse } from 'next/server';
import { z } from 'zod';

import { isLocalOrderId, markOrderPaid, getOrderByRazorpayId } from '@/lib/server/orders';
import { razorpayConfig, verifyPaymentSignature } from '@/lib/server/razorpay';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const bodySchema = z.object({
  razorpay_order_id: z.string().min(1).max(120),
  razorpay_payment_id: z.string().min(1).max(120),
  razorpay_signature: z.string().min(1).max(256),
  customerName: z.string().max(120).optional(),
  customerEmail: z.string().max(200).optional(),
  customerPhone: z.string().max(40).optional(),
});

export async function POST(req: Request) {
  let parsed: z.infer<typeof bodySchema>;
  try {
    parsed = bodySchema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  const orderId = parsed.razorpay_order_id;
  const order = await getOrderByRazorpayId(orderId);
  if (!order) {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  }

  // Developer mode: local orders only exist when Razorpay keys are not set.
  // Signature check runs before any token is handed back, paid or not - an
  // order id alone must never unlock the download.
  const localDev = isLocalOrderId(orderId) && !razorpayConfig();
  if (!localDev) {
    const valid = verifyPaymentSignature(
      orderId,
      parsed.razorpay_payment_id,
      parsed.razorpay_signature,
    );
    if (!valid) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }
  }

  // Already paid (webhook got there first, or a retry): hand back the token.
  if (order.status === 'paid') {
    return NextResponse.json({
      verified: true,
      alreadyPaid: true,
      downloadToken: order.downloadToken,
      redirectUrl: `/checkout/success?orderId=${encodeURIComponent(order.razorpayOrderId)}&token=${encodeURIComponent(order.downloadToken)}`,
    });
  }

  const customerEmail = parsed.customerEmail?.trim() || null;
  const paid = await markOrderPaid(orderId, {
    paymentId: parsed.razorpay_payment_id,
    signature: localDev ? null : parsed.razorpay_signature,
    customerName: parsed.customerName?.trim() || null,
    customerEmail,
    customerPhone: parsed.customerPhone?.trim() || null,
  });

  if (!paid) {
    return NextResponse.json({ error: 'Could not finalise order' }, { status: 500 });
  }

  return NextResponse.json({
    verified: true,
    downloadToken: paid.downloadToken,
    redirectUrl: `/checkout/success?orderId=${encodeURIComponent(paid.razorpayOrderId)}&token=${encodeURIComponent(paid.downloadToken)}`,
  });
}
