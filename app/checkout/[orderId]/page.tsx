import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Check, Lock, ShieldCheck } from 'lucide-react';

import { getOrderByRazorpayId, isLocalOrderId } from '@/lib/server/orders';
import { getProductDetailById } from '@/lib/products';
import { editionTheme } from '@/lib/edition-themes';
import { publicRazorpayKeyId } from '@/lib/server/razorpay';
import { formatPaise } from '@/lib/format';
import { MiniBook } from '@/components/products/MiniBook';
import { PaymentCard, type PaymentSummary } from '@/components/checkout/PaymentCard';
import { CheckoutEmberReveal } from '@/components/checkout/CheckoutEmberReveal';
import { SITE_NAME } from '@/lib/site';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: `Secure checkout — ${SITE_NAME}`,
  robots: { index: false, follow: false },
};

export default async function CheckoutPage({ params }: { params: { orderId: string } }) {
  const orderId = decodeURIComponent(params.orderId);
  const order = await getOrderByRazorpayId(orderId);
  const product = order ? await getProductDetailById(order.productId) : null;

  // Ambient glow in the edition's colour: the payment page inherits the product
  // stage's wash (--edition-glow feeds the top radial; the burn lands in #050505).
  const editionRow =
    product?.editions.find((e) => e.name === order?.editionName) ?? product?.editions[0];
  const theme = order ? editionTheme(editionRow ?? { name: order.editionName }) : null;

  return (
    <div
      className="checkout-page relative min-h-screen overflow-hidden"
      style={theme ? ({ '--edition-glow': theme.glow } as CSSProperties) : undefined}
    >
      <CheckoutEmberReveal />

      <div
        aria-hidden="true"
        className="checkout-glow pointer-events-none absolute inset-x-0 top-0 h-[440px]"
      />

      <div className="relative">
        <CheckoutTopBar />

        <main className="container-x pb-24 pt-8 md:pt-12">
          {!order ? (
            <MissingOrder />
          ) : order.status === 'paid' ? (
            <AlreadyPaid orderId={order.razorpayOrderId} token={order.downloadToken} />
          ) : (
            <CheckoutBody order={order} product={product} />
          )}
        </main>
      </div>
    </div>
  );
}

function CheckoutTopBar() {
  return (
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
          256-bit SSL · Secure checkout
        </span>
      </div>
    </header>
  );
}

function MissingOrder() {
  return (
    <div className="mx-auto mt-16 max-w-[460px] rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-8 text-center">
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
        Checkout
      </p>
      <h1 className="mt-3 text-[26px] font-medium leading-tight tracking-[-0.03em] text-[var(--text)]">
        This order no longer exists.
      </h1>
      <p className="mt-3 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
        Orders expire when the checkout tab is closed for too long. Start again from the product
        page — nothing was charged.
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

function AlreadyPaid({ orderId, token }: { orderId: string; token: string }) {
  const href = `/checkout/success?orderId=${encodeURIComponent(orderId)}&token=${encodeURIComponent(token)}`;
  return (
    <div className="mx-auto mt-16 max-w-[460px] rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-8 text-center">
      <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[var(--primary)] text-black">
        <Check className="h-5 w-5" strokeWidth={2.6} aria-hidden="true" />
      </span>
      <h1 className="mt-5 text-[26px] font-medium leading-tight tracking-[-0.03em] text-[var(--text)]">
        Order already paid.
      </h1>
      <p className="mt-3 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
        Payment for this order is confirmed. Head to your download page to get the files.
      </p>
      <Link
        href={href}
        className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-[var(--primary)] px-5 text-[13px] font-semibold text-[var(--primary-foreground)] transition-colors hover:bg-[var(--accent-bright)]"
      >
        Go to your download
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </div>
  );
}

async function CheckoutBody({
  order,
  product,
}: {
  order: NonNullable<Awaited<ReturnType<typeof getOrderByRazorpayId>>>;
  product: Awaited<ReturnType<typeof getProductDetailById>>;
}) {
  const edition =
    product?.editions.find((e) => e.name === order.editionName) ?? product?.editions[0];
  const bullets =
    product && product.features.length > 0
      ? product.features
      : [
          'Instant PDF + EPUB download',
          'Lifetime free updates',
          `${order.licenseLabel} license`,
          'GST invoice',
        ];

  const summary: PaymentSummary = {
    orderId: order.razorpayOrderId,
    productName: order.productName,
    editionName: order.editionName,
    licenseLabel: order.licenseLabel,
    amountPaise: order.amountPaise,
    currency: order.currency,
    productSlug: order.productSlug,
    keyId: publicRazorpayKeyId(),
    isLocalOrder: isLocalOrderId(order.razorpayOrderId),
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
      {/* summary */}
      <section aria-labelledby="summary-heading" className="order-2 lg:order-1 lg:col-span-7">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
          Order summary
        </p>
        <h1
          id="summary-heading"
          className="mt-2 text-[30px] font-medium leading-[1.02] tracking-[-0.04em] text-[var(--text)] md:text-[38px]"
        >
          {order.productName}
        </h1>

        <div className="mt-7 flex flex-col gap-6 rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="mx-auto w-[128px] shrink-0 sm:mx-0">
            <MiniBook
              title={order.productName}
              subtitle={product?.subtitle}
              format={product?.format}
              coverBg={edition?.coverBg ?? product?.coverBg ?? '#0D0E12'}
              coverInk={edition?.coverInk ?? product?.coverInk ?? '#E1E0CC'}
              coverSrc={edition?.coverSrc}
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] px-3 py-1 text-[11.5px] text-[var(--text-secondary)]">
                <span
                  className="block h-2 w-2 rounded-full"
                  style={{ background: edition?.swatch ?? '#0D0E12' }}
                  aria-hidden="true"
                />
                {order.editionName} edition
              </span>
              <span className="inline-flex items-center rounded-full border border-[var(--border)] px-3 py-1 text-[11.5px] text-[var(--text-secondary)]">
                {order.licenseLabel} license
              </span>
            </div>
            <p className="mt-3 text-[13px] leading-relaxed text-[var(--text-secondary)]">
              {product?.format ?? 'Digital download'} · one-time payment
            </p>
            {product?.subtitle ? (
              <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--text-muted)]">
                {product.subtitle}
              </p>
            ) : null}
          </div>
        </div>

        <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
          {bullets.slice(0, 4).map((bullet) => (
            <li key={bullet} className="flex items-start gap-2.5 text-[13px] leading-snug text-[var(--text-secondary)]">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--primary)]" strokeWidth={2.4} aria-hidden="true" />
              {bullet}
            </li>
          ))}
          <li className="flex items-start gap-2.5 text-[13px] leading-snug text-[var(--text-secondary)]">
            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--primary)]" strokeWidth={2.4} aria-hidden="true" />
            GST invoice on your email
          </li>
        </ul>

        <div className="mt-8 overflow-hidden rounded-2xl border border-[var(--border)]">
          <dl className="divide-y divide-[var(--border)] text-[13.5px]">
            <div className="flex items-center justify-between gap-4 px-5 py-3.5">
              <dt className="text-[var(--text-secondary)]">
                {order.productName} — {order.editionName}, {order.licenseLabel}
              </dt>
              <dd className="tabular-nums text-[var(--text)]">{formatPaise(order.amountPaise)}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 px-5 py-3.5">
              <dt className="text-[var(--text-secondary)]">Instant digital delivery</dt>
              <dd className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                Free
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 bg-[rgba(225,224,204,0.03)] px-5 py-4">
              <dt className="text-[15px] font-medium text-[var(--text)]">Total</dt>
              <dd className="text-[22px] font-semibold tabular-nums tracking-[-0.03em] text-[var(--text)]">
                {formatPaise(order.amountPaise)}
              </dd>
            </div>
          </dl>
        </div>

        <p className="mt-4 flex items-start gap-2 text-[11.5px] leading-relaxed text-[var(--text-muted)]">
          <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          By paying you agree that digital downloads are final once delivered. If a file is
          broken or missing, email hello@cinder.example and we will fix it or refund it.
        </p>
      </section>

      {/* payment */}
      <section aria-label="Payment" className="order-1 lg:order-2 lg:col-span-5">
        <PaymentCard summary={summary} />
      </section>
    </div>
  );
}
