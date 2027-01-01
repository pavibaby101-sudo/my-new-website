import { NextResponse } from 'next/server';
import { getOrderByRazorpayId } from '@/lib/server/orders';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Safe order summary for the checkout landing page. No secrets. */
export async function GET(
  _req: Request,
  { params }: { params: { orderId: string } },
) {
  const order = await getOrderByRazorpayId(params.orderId);
  if (!order) {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  }

  return NextResponse.json(
    {
      orderId: order.razorpayOrderId,
      internalOrderId: order.id,
      productId: order.productId,
      productSlug: order.productSlug,
      productName: order.productName,
      editionName: order.editionName,
      licenseLabel: order.licenseLabel,
      amountPaise: order.amountPaise,
      currency: order.currency,
      status: order.status,
      customerEmail: order.customerEmail ?? undefined,
      downloadToken: order.status === 'paid' ? order.downloadToken : undefined,
    },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
