import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Check, Lock } from 'lucide-react';

import { getOrderByRazorpayId, isLocalOrderId } from '@/lib/server/orders';
import { getProductDetailById } from '@/lib/products';
import { editionTheme } from '@/lib/edition-themes';
import { publicRazorpayKeyId } from '@/lib/server/razorpay';
import { formatPaise } from '@/lib/format';
import { MiniBook } from '@/components/products/MiniBook';
import { PaymentCard, type PaymentSummary } from '@/components/checkout/PaymentCard';
import { CheckoutEmberReveal } from '@/components/checkout/CheckoutEmberReveal';
import { CheckoutBackdrop } from '@/components/checkout/CheckoutBackdrop';
import { CheckoutSheen } from '@/components/checkout/CheckoutSheen';
import { SITE_NAME } from '@/lib/site';
import './checkout.css';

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
      <CheckoutBackdrop />
      <CheckoutSheen />

      <div className="relative z-10">
        <CheckoutTopBar orderId={order?.razorpayOrderId} />

        <main className="container-x pb-24 pt-8 md:pt-10">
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

function CheckoutTopBar({ orderId }: { orderId?: string }) {
  const short = orderId ? orderId.slice(-6).toUpperCase() : null;
  return (
    <header className="container-x pt-4 md:pt-5">
      <div className="liquid-glass co-header">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/"
            className="text-[21px] font-medium leading-none tracking-[-0.02em] text-[#E1E0CC] transition-opacity hover:opacity-80 md:text-[22px]"
          >
            Cinder*
          </Link>
          <span className="co-badge">{short ? `Order #${short}` : 'Secure checkout'}</span>
        </div>
        <span className="co-ssl">
          <span className="co-dot" aria-hidden="true" />
          <Lock className="h-3 w-3" aria-hidden="true" />
          256-bit SSL · Razorpay secure
        </span>
      </div>
    </header>
  );
}

function MissingOrder() {
  return (
    <div className="liquid-glass co-state mx-auto mt-16 max-w-[460px]">
      <p className="co-eyebrow">Checkout</p>
      <h1 className="mt-3 text-[26px] font-medium leading-tight tracking-[-0.03em] text-[#f5f2ea]">
        This order no longer exists.
      </h1>
      <p className="mt-3 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
        Orders expire when the checkout tab is closed for too long. Start again from the product
        page — nothing was charged.
      </p>
      <Link href="/#products" className="co-pearl-btn mt-6">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to store
      </Link>
    </div>
  );
}

function AlreadyPaid({ orderId, token }: { orderId: string; token: string }) {
  const href = `/checkout/success?orderId=${encodeURIComponent(orderId)}&token=${encodeURIComponent(token)}`;
  return (
    <div className="liquid-glass co-state mx-auto mt-16 max-w-[460px]">
      <span className="co-check-orb">
        <Check className="h-5 w-5" strokeWidth={2.6} aria-hidden="true" />
      </span>
      <h1 className="mt-5 text-[26px] font-medium leading-tight tracking-[-0.03em] text-[#f5f2ea]">
        Order already paid.
      </h1>
      <p className="mt-3 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
        Payment for this order is confirmed. Head to your download page to get the files.
      </p>
      <Link href={href} className="co-pearl-btn mt-6">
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
  const theme = editionTheme(edition ?? { name: order.editionName });
  const bullets =
    product && product.features.length > 0
      ? product.features
      : [
          'Instant PDF + EPUB download',
          'Lifetime free updates',
          `${order.licenseLabel} license`,
          'GST invoice',
        ];

  const perks = bullets.slice(0, 4);
  if (!perks.some((b) => /gst invoice/i.test(b))) perks.push('GST invoice on your email');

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

  const swatch = edition?.swatch ?? theme.swatch;

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
      {/* summary */}
      <section
        aria-labelledby="summary-heading"
        className="co-rise order-2 lg:order-1 lg:col-span-7"
        style={{ '--co-d': '90ms' } as CSSProperties}
      >
        <p className="co-eyebrow">Order summary</p>
        <h1
          id="summary-heading"
          className="co-title mt-2 text-[30px] font-semibold leading-[1.02] tracking-[-0.04em] md:text-[38px]"
        >
          {order.productName}
        </h1>

        <div
          className="liquid-glass co-showcase mt-7 flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-6"
          style={{ '--co-tint': theme.glow } as CSSProperties}
        >
          <span className="co-showcase-glow" aria-hidden="true" />
          <div className="co-pedestal mx-auto sm:mx-0">
            <span className="co-pedestal-glow" aria-hidden="true" />
            <span className="co-pedestal-plate" aria-hidden="true" />
            <div className="co-pedestal-book">
              <MiniBook
                title={order.productName}
                subtitle={product?.subtitle}
                format={product?.format}
                coverBg={edition?.coverBg ?? product?.coverBg ?? '#0D0E12'}
                coverInk={edition?.coverInk ?? product?.coverInk ?? '#E1E0CC'}
                coverSrc={edition?.coverSrc}
              />
            </div>
          </div>
          <div className="relative min-w-0 flex-1">
            <div className="flex flex-wrap gap-2">
              <span className="co-pill">
                <span
                  className="co-pill-dot"
                  style={{ background: swatch, color: swatch }}
                  aria-hidden="true"
                />
                {order.editionName} edition
              </span>
              <span className="co-pill">{order.licenseLabel} license</span>
            </div>
            <p className="mt-3 text-[13px] leading-relaxed text-[rgba(225,224,204,0.74)]">
              {product?.format ?? 'Digital download'} · one-time payment
            </p>
            {product?.subtitle ? (
              <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--text-muted)]">
                {product.subtitle}
              </p>
            ) : null}
          </div>
        </div>

        <ul className="co-perks">
          {perks.map((bullet) => (
            <li key={bullet} className="co-perk">
              <span className="co-perk-check" aria-hidden="true">
                <Check className="h-3 w-3" strokeWidth={2.8} />
              </span>
              <span>{bullet}</span>
            </li>
          ))}
        </ul>

        <div className="liquid-glass co-receipt mt-8">
          <dl>
            <div className="co-receipt-row">
              <dt className="text-[rgba(225,224,204,0.82)]">
                {order.productName} — {order.editionName}, {order.licenseLabel}
              </dt>
              <dd className="shrink-0 tabular-nums text-[#f5f2ea]">
                {formatPaise(order.amountPaise)}
              </dd>
            </div>
            <div className="co-receipt-row">
              <dt className="text-[rgba(225,224,204,0.82)]">Instant digital delivery</dt>
              <dd>
                <span className="co-free-pill">Free</span>
              </dd>
            </div>
            <div className="co-receipt-divider" role="presentation" />
            <div className="co-total-row">
              <dt className="co-total-label">Total</dt>
              <dd className="co-total-value">{formatPaise(order.amountPaise)}</dd>
            </div>
          </dl>
        </div>

        <p className="mt-5 flex items-start gap-2.5 text-[11.5px] leading-relaxed text-[rgba(225,224,204,0.55)]">
          <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          By paying you agree that digital downloads are final once delivered. If a file is
          broken or missing, email hello@cinder.example and we will fix it or refund it.
        </p>
      </section>

      {/* payment */}
      <section
        aria-label="Payment"
        className="co-rise order-1 lg:order-2 lg:col-span-5"
        style={{ '--co-d': '200ms' } as CSSProperties}
      >
        <PaymentCard summary={summary} />
      </section>
    </div>
  );
}
