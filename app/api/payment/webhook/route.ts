import { NextResponse, type NextRequest } from 'next/server';
import { markOrderPaid } from '@/lib/server/orders';
import { verifyWebhookSignature } from '@/lib/server/razorpay';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface RazorpayWebhook {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        email?: string;
        contact?: string;
        notes?: Record<string, string>;
      };
    };
    order?: {
      entity?: {
        id?: string;
      };
    };
  };
}

const PAID_EVENTS = new Set(['payment.captured', 'order.paid']);

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get('x-razorpay-signature');

  if (!verifyWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  let event: RazorpayWebhook;
  try {
    event = JSON.parse(rawBody) as RazorpayWebhook;
  } catch {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }

  const payment = event.payload?.payment?.entity;
  const orderId = payment?.order_id ?? event.payload?.order?.entity?.id;

  if (event.event && PAID_EVENTS.has(event.event) && orderId) {
    const notes = payment?.notes ?? {};
    await markOrderPaid(orderId, {
      paymentId: payment?.id ?? 'webhook',
      customerName: notes.customerName ?? null,
      customerEmail: payment?.email ?? notes.customerEmail ?? null,
      customerPhone: payment?.contact ?? notes.customerPhone ?? null,
    });
  }

  return NextResponse.json({ received: true });
}
