import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';

import { getProductDetailById } from '@/lib/products';
import { createRazorpayOrder, publicRazorpayKeyId, razorpayConfig } from '@/lib/server/razorpay';
import { insertOrder, LOCAL_ORDER_PREFIX } from '@/lib/server/orders';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const bodySchema = z.object({
  productId: z.string().min(1).max(120),
  editionName: z.string().max(80).optional(),
  licenseLabel: z.string().max(80).optional(),
});

export async function POST(req: Request) {
  let parsed: z.infer<typeof bodySchema>;
  try {
    parsed = bodySchema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  const product = await getProductDetailById(parsed.productId);
  if (!product) {
    return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  }

  const edition =
    (parsed.editionName
      ? product.editions.find((e) => e.name === parsed.editionName)
      : undefined) ??
    product.editions[0];
  if (!edition) {
    return NextResponse.json({ error: 'Edition not found' }, { status: 400 });
  }

  // Server-authoritative price: only the catalog row decides what is charged.
  const tier = parsed.licenseLabel
    ? product.licenses.find((l) => l.label === parsed.licenseLabel)
    : product.licenses[0];
  let licenseLabel: string;
  let priceInr: number;

  if (product.licenses.length > 0) {
    if (!tier) {
      return NextResponse.json({ error: 'License not found' }, { status: 400 });
    }
    if (edition.unavailableTiers?.some((t) => t.toLowerCase() === tier.label.toLowerCase())) {
      return NextResponse.json(
        { error: `${tier.label} is not available with ${edition.name}` },
        { status: 400 },
      );
    }
    licenseLabel = tier.label;
    priceInr = tier.priceInr;
  } else {
    // A product edited in InsForge without license rows: base price applies.
    licenseLabel = parsed.licenseLabel?.trim() || 'Personal';
    priceInr = product.priceInr;
  }

  const amountPaise = Math.round(priceInr * 100);
  if (!Number.isFinite(amountPaise) || amountPaise < 100) {
    return NextResponse.json({ error: 'Price is not configured for this license' }, { status: 500 });
  }

  const configured = razorpayConfig();
  let razorpayOrderId: string;
  let mode: 'razorpay' | 'local' = 'razorpay';

  if (configured) {
    try {
      const receipt = `ord_${Date.now().toString(36)}_${randomUUID().slice(0, 8)}`;
      const order = await createRazorpayOrder({
        amountPaise,
        receipt,
        notes: {
          productId: product.id,
          editionName: edition.name,
          licenseLabel,
        },
      });
      razorpayOrderId = order.id;
    } catch (error) {
      console.error('[create-order] razorpay', error);
      return NextResponse.json(
        { error: 'Could not start checkout. Try again.' },
        { status: 502 },
      );
    }
  } else {
    mode = 'local';
    razorpayOrderId = `${LOCAL_ORDER_PREFIX}${Date.now().toString(36)}${randomUUID().slice(0, 8)}`;
  }

  const record = await insertOrder({
    razorpayOrderId,
    productId: product.id,
    productSlug: product.slug,
    productName: product.name,
    editionName: edition.name,
    licenseLabel,
    amountPaise,
    currency: 'INR',
  });

  if (!record) {
    return NextResponse.json({ error: 'Could not record the order' }, { status: 500 });
  }

  return NextResponse.json({
    orderId: record.razorpayOrderId,
    internalOrderId: record.id,
    amount: amountPaise,
    currency: 'INR',
    keyId: publicRazorpayKeyId(),
    checkoutUrl: `/checkout/${encodeURIComponent(record.razorpayOrderId)}`,
    mode,
  });
}
