import { NextResponse, type NextRequest } from 'next/server';

import { getProductFilePath, getProductDetailById } from '@/lib/products';
import { findOrderByDownloadToken } from '@/lib/server/orders';
import { insforgeAdmin } from '@/lib/server/insforge';
import { buildSimplePdf } from '@/lib/server/pdf';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * GET /api/download/[token]
 * Requires a paid order whose download_token matches. With InsForge storage
 * configured the private file is served through a 10-minute signed URL;
 * without it, a placeholder PDF receipt is streamed so the flow stays testable.
 */
export async function GET(_req: NextRequest, { params }: { params: { token: string } }) {
  const order = await findOrderByDownloadToken(params.token);
  if (!order || order.status !== 'paid') {
    return NextResponse.json({ error: 'Download not available' }, { status: 404 });
  }

  const filePath = await getProductFilePath(order.productId);
  const bucket = (process.env.INSFORGE_BUCKET ?? 'product-files').trim();
  const admin = insforgeAdmin();

  if (admin && filePath) {
    try {
      const { data, error } = await admin.storage.from(bucket).createSignedUrl(filePath, 600);
      if (!error && data?.signedUrl) {
        return NextResponse.redirect(data.signedUrl, 302);
      }
    } catch {
      // fall through to the placeholder deliverable
    }
  }

  const detail = await getProductDetailById(order.productId);
  const ext = filePath ? (filePath.match(/\.[a-z0-9]+$/i)?.[0] ?? '.pdf') : '.pdf';
  const empty = detail?.editions.length === 1 && detail.editions[0]?.name.toLowerCase().includes('bundle');

  const lines = [
    `Order ${order.razorpayOrderId} - paid`,
    `Edition: ${order.editionName} - License: ${order.licenseLabel}`,
    `Amount: Rs ${(order.amountPaise / 100).toFixed(2)} - ${order.status.toUpperCase()}`,
    '',
    order.productName,
    detail?.subtitle ?? '',
    '',
    ...(empty ? ['Your complete bundle includes every edition of this title.'] : []),
    detail?.description ?? '',
    '',
    'Inside:',
    ...(detail?.chapters ?? []).map((c) => `  Chapter ${c.number} — ${c.title}`),
    '',
    'Contents:',
    ...(detail?.features ?? []).map((f) => `  - ${f}`),
    '',
    'This placeholder is served in developer mode (no InsForge storage bucket',
    'configured). Upload the real deliverable to storage and set file_path on',
    'the product row to serve it instead.',
  ];

  const bytes = buildSimplePdf(order.productName, lines);
  const filename = `${order.productSlug || 'cinder-product'}${ext === '.pdf' ? '.pdf' : '-receipt.pdf'}`;

  return new Response(bytes.buffer as ArrayBuffer, {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'private, no-store',
    },
  });
}
