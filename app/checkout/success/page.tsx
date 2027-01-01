import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Download, ShieldCheck } from 'lucide-react';

import { getOrderByRazorpayId } from '@/lib/server/orders';
import { getProductDetailById } from '@/lib/products';
import { formatPaise } from '@/lib/format';
import { SITE_NAME } from '@/lib/site';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: `Payment confirmed — ${SITE_NAME}`,
  robots: { index: false, follow: false },
};

interface Search {
  searchParams: { orderId?: string | string[]; token?: string | string[] };
}

function first(v: string | string[] | undefined): string {
  return Array.isArray(v) ? v[0] ?? '' : v ?? '';
}

export default async function SuccessPage({ searchParams }: Search) {
  const orderId = first(searchParams.orderId);
  const token = first(searchParams.token);

  const order = orderId ? await getOrderByRazorpayId(orderId) : null;
  const valid = !!order && order.status === 'paid' && token.length > 0 && order.downloadToken === token;

  return (
    <div className="relative min-h-screen">
      <header className="border-b border-[var(--border)]">
        <div className="container-x flex h-[64px] items-center justify-between gap-4">
          <Link
            href="/"
            className="text-[22px] font-medium leading-none tracking-[-0.02em] text-[var(--text)] transition-opacity hover:opacity-80"
          >
            Cinder*
          </Link>
          <span className="inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Secure order
          </span>
        </div>
      </header>

      <main className="container-x pb-24 pt-12 md:pt-16">
        {valid && order ? (
          <Confirmed
            orderId={order.razorpayOrderId}
            token={token}
            product={order.productName}
            productSlug={order.productSlug}
            editionName={order.editionName}
            licenseLabel={order.licenseLabel}
            amountPaise={order.amountPaise}
            paymentId={order.razorpayPaymentId ?? ''}
            paidAt={order.paidAt}
            email={order.customerEmail ?? ''}
            format={(await getProductDetailById(order.productId))?.format}
          />
        ) : (
          <Unconfirmed />
        )}
      </main>
    </div>
  );
}

function Confirmed({
  orderId,
  token,
  product,
  productSlug,
  editionName,
  licenseLabel,
  amountPaise,
  paymentId,
  paidAt,
  email,
  format,
}: {
  orderId: string;
  token: string;
  product: string;
  productSlug: string;
  editionName: string;
  licenseLabel: string;
  amountPaise: number;
  paymentId: string;
  paidAt: string | null | undefined;
  email: string;
  format?: string;
}) {
  const paidDate = paidAt ? new Date(paidAt) : null;
  const paidLabel =
    paidDate && !Number.isNaN(paidDate.getTime())
      ? paidDate.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
      : 'Just now';

  const details: Array<[string, string]> = [
    ['Order', orderId],
    ['Payment', paymentId || '—'],
    ['Product', product],
    ['Edition', editionName],
    ['License', licenseLabel],
    ['Amount', formatPaise(amountPaise)],
    ['Paid', paidLabel],
  ];

  return (
    <div className="mx-auto max-w-[720px]">
      <div className="flex flex-col items-center text-center">
        <span className="dp-check" aria-hidden="true">
          <svg viewBox="0 0 64 64" className="h-[76px] w-[76px]">
            <circle className="dp-check-circle" cx="32" cy="32" r="29" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path className="dp-check-path" d="M19.5 33.2l8.6 8.6 16.6-19" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>

        <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
          Payment confirmed
        </p>
        <h1 className="mt-3 text-[36px] font-medium leading-[1.0] tracking-[-0.045em] text-[var(--text)] md:text-[46px]">
          You&apos;re in. Download away.
        </h1>
        <p className="mt-4 max-w-[48ch] text-[14.5px] leading-[1.6] text-[var(--text-secondary)]">
          {product} — {editionName} edition, {licenseLabel} license{format ? ` (${format})` : ''}.
          Your receipt and download link {email ? `have been sent to ${email}` : 'are ready below'}.
        </p>
      </div>

      <div className="mt-9 rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-5 md:p-6">
        <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
          {details.map(([label, value]) => (
            <div key={label} className="min-w-0 border-b border-[var(--border)] pb-3 last:border-b-0 sm:last:border-b sm:[&:nth-last-child(2)]:border-b-0">
              <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                {label}
              </dt>
              <dd className="mt-1.5 truncate text-[13.5px] text-[var(--text)]" title={value}>
                {value}
              </dd>
            </div>
          ))}
        </dl>

        <a
          href={`/api/download/${encodeURIComponent(token)}`}
          className="group mt-7 inline-flex h-[54px] w-full items-center justify-center gap-2.5 rounded-full bg-[var(--primary)] px-6 text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--primary-foreground)] transition-[background-color,transform] duration-200 hover:bg-[var(--accent-bright)] active:scale-[0.993]"
        >
          <Download className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" aria-hidden="true" />
          Download ebook / files
        </a>
        <p className="mt-3 text-center text-[11.5px] leading-relaxed text-[var(--text-muted)]">
          Keep this page&apos;s link — it is your download and re-download. The link stays valid
          for this order.
        </p>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-3">
        <Link
          href="/#products"
          className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.16em] text-[var(--text-muted)] transition-colors hover:text-[var(--text)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to store
        </Link>
        <Link
          href={`/product/${productSlug}`}
          className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[var(--text-muted)] transition-colors hover:text-[var(--text)]"
        >
          View product page
        </Link>
      </div>
    </div>
  );
}

function Unconfirmed() {
  return (
    <div className="mx-auto max-w-[480px] rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-8 text-center">
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
        Order status
      </p>
      <h1 className="mt-3 text-[26px] font-medium leading-tight tracking-[-0.03em] text-[var(--text)]">
        We couldn&apos;t confirm this payment.
      </h1>
      <p className="mt-3 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
        This link is missing a valid order token, or the payment is still being confirmed. If
        money left your account, wait a minute and refresh — webhooks sometimes land a little
        after your browser does.
      </p>
      <Link
        href="/#products"
        className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-[var(--primary)] px-5 text-[13px] font-semibold text-[var(--primary-foreground)] transition-colors hover:bg-[var(--accent-bright)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to store
      </Link>
    </div>
  );
}
