'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Lock, ShieldCheck } from 'lucide-react';

import { Spinner } from '@/components/ui/Spinner';
import { cn } from '@/lib/cn';
import { formatPaise } from '@/lib/format';
import {
  loadRazorpayCheckout,
  verifyPayment,
  type RazorpaySuccess,
} from '@/lib/checkout-client';

export interface PaymentSummary {
  orderId: string;
  productName: string;
  editionName: string;
  licenseLabel: string;
  amountPaise: number;
  currency: string;
  productSlug: string;
  keyId: string | null;
  isLocalOrder: boolean;
}

type Phase = 'idle' | 'opening' | 'verifying' | 'error';

const INPUT =
  'h-12 w-full rounded-xl border border-[var(--border)] bg-[rgba(225,224,204,0.025)] px-4 text-[14px] text-[var(--text)] placeholder:text-[var(--text-subtle)] outline-none transition-colors duration-200 focus:border-[var(--border-accent)] focus:bg-[rgba(225,224,204,0.045)]';
const LABEL = 'block font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-muted)]';

function validEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

export function PaymentCard({ summary }: { summary: PaymentSummary }) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState<string | null>(null);

  const devMode = summary.isLocalOrder || !summary.keyId;

  const fail = (msg: string) => {
    setPhase('error');
    setMessage(msg);
  };

  const onVerifiedRedirect = (redirectUrl?: string, token?: string) => {
    const url =
      redirectUrl ??
      `/checkout/success?orderId=${encodeURIComponent(summary.orderId)}&token=${encodeURIComponent(token ?? '')}`;
    router.push(url);
  };

  const verify = async (payload: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) => {
    setPhase('verifying');
    setMessage(null);
    try {
      const data = await verifyPayment({
        ...payload,
        customerName: name.trim(),
        customerEmail: email.trim(),
        customerPhone: phone.trim() || undefined,
      });
      if (!data.verified) {
        fail(data.error ?? 'We could not verify the payment. If money was deducted, contact support.');
        return;
      }
      onVerifiedRedirect(data.redirectUrl, data.downloadToken);
    } catch {
      fail('Network error while verifying. Your card was charged — reload this page to confirm.');
    }
  };

  const openRazorpay = async () => {
    setPhase('opening');
    setMessage(null);
    const ready = await loadRazorpayCheckout();
    if (!ready || !window.Razorpay) {
      fail('Razorpay checkout could not load. Disable your ad-blocker and try again.');
      return;
    }

    const rzp = new window.Razorpay({
      key: summary.keyId as string,
      amount: summary.amountPaise,
      currency: summary.currency || 'INR',
      name: 'Cinder',
      description: `${summary.productName} — ${summary.licenseLabel} (${summary.editionName})`,
      order_id: summary.orderId,
      prefill: {
        name: name.trim(),
        email: email.trim(),
        contact: phone.trim() || undefined,
      },
      theme: { color: '#E1E0CC' },
      handler: (response: RazorpaySuccess) => {
        void verify({
          razorpay_order_id: response.razorpay_order_id,
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_signature: response.razorpay_signature,
        });
      },
      modal: {
        ondismiss: () => {
          setPhase('idle');
          setMessage('Payment cancelled. You can retry safely.');
        },
      },
    });
    rzp.on('payment.failed', () => {
      fail('Payment failed. No money left your account. Try a different method.');
    });
    rzp.open();
  };

  const simulateDevPayment = async () => {
    // Developer mode: no Razorpay keys in the environment, local order prefix.
    await verify({
      razorpay_order_id: summary.orderId,
      razorpay_payment_id: `pay_local_${Date.now().toString(36)}`,
      razorpay_signature: 'local_dev_signature',
    });
  };

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const next: { name?: string; email?: string } = {};
    if (!name.trim()) next.name = 'Enter the name on the receipt.';
    if (!validEmail(email)) next.email = 'Enter a valid email — the download link goes here.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    if (devMode) {
      await simulateDevPayment();
      return;
    }
    await openRazorpay();
  };

  const busy = phase === 'opening' || phase === 'verifying';

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-6 shadow-[0_40px_120px_-50px_rgba(0,0,0,0.9)] md:p-7"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[19px] font-medium tracking-[-0.02em] text-[var(--text)]">
          Pay with Razorpay
        </h2>
        <span className="inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
          <Lock className="h-3 w-3" aria-hidden="true" />
          Secure
        </span>
      </div>
      <p className="mt-1.5 text-[12.5px] leading-relaxed text-[var(--text-muted)]">
        UPI, cards, netbanking and wallets. Your details go straight to Razorpay — this site
        never sees your card number.
      </p>

      <div className="mt-6 grid gap-4">
        <div>
          <label htmlFor="ck-name" className={LABEL}>
            Full name
          </label>
          <input
            id="ck-name"
            name="name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
            }}
            placeholder="As it should appear on the receipt"
            aria-invalid={!!errors.name}
            className={cn(INPUT, 'mt-2', errors.name && 'border-[#c9866f]')}
            disabled={busy}
          />
          {errors.name ? (
            <p className="mt-1.5 text-[11.5px] text-[#e8a08c]">{errors.name}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="ck-email" className={LABEL}>
            Email address
          </label>
          <input
            id="ck-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
            }}
            placeholder="you@example.com"
            aria-invalid={!!errors.email}
            className={cn(INPUT, 'mt-2', errors.email && 'border-[#c9866f]')}
            disabled={busy}
          />
          {errors.email ? (
            <p className="mt-1.5 text-[11.5px] text-[#e8a08c]">{errors.email}</p>
          ) : null}
          <p className="mt-1.5 text-[11px] text-[var(--text-subtle)]">
            Required — your download link and receipt go here.
          </p>
        </div>

        <div>
          <label htmlFor="ck-phone" className={LABEL}>
            Phone number <span className="text-[var(--text-subtle)]">(optional)</span>
          </label>
          <input
            id="ck-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91"
            className={cn(INPUT, 'mt-2')}
            disabled={busy}
          />
        </div>
      </div>

      {devMode ? (
        <div className="mt-5 rounded-xl border border-[var(--border)] bg-[rgba(225,224,204,0.03)] p-3.5 text-[12px] leading-relaxed text-[var(--text-secondary)]">
          <strong className="font-medium text-[var(--text)]">Developer mode.</strong> Razorpay
          keys are not set in this environment, so no real payment is taken. The button below
          completes a simulated payment and continues to the success page.
        </div>
      ) : null}

      <button
        type="submit"
        disabled={busy}
        aria-busy={busy}
        className="group mt-6 inline-flex h-[54px] w-full items-center justify-center gap-2.5 rounded-full bg-[var(--primary)] px-6 text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--primary-foreground)] transition-[background-color,transform] duration-200 hover:bg-[var(--accent-bright)] active:scale-[0.993] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-bright)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)] disabled:cursor-progress disabled:opacity-90"
      >
        {busy ? <Spinner className="h-4 w-4" /> : null}
        {phase === 'verifying' ? (
          'Verifying payment…'
        ) : phase === 'opening' ? (
          'Opening Razorpay…'
        ) : devMode ? (
          <>
            Pay {formatPaise(summary.amountPaise)} · complete simulated payment
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </>
        ) : (
          <>
            Pay {formatPaise(summary.amountPaise)} securely with Razorpay
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </>
        )}
      </button>

      <div aria-live="polite" className="min-h-[20px]">
        {message ? (
          <p
            className={cn(
              'mt-3 text-center text-[12px] leading-relaxed',
              phase === 'error' ? 'text-[#e8a08c]' : 'text-[var(--text-muted)]',
            )}
          >
            {message}
          </p>
        ) : null}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 border-t border-[var(--border)] pt-4 font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
        {['UPI', 'Cards', 'Netbanking', 'Wallets'].map((m) => (
          <span key={m} className="inline-flex items-center gap-1.5">
            <span className="block h-1 w-1 rounded-full bg-[var(--text-subtle)]" aria-hidden="true" />
            {m}
          </span>
        ))}
      </div>
      <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[10.5px] text-[var(--text-subtle)]">
        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
        Secured by Razorpay · 256-bit SSL · We never store your card details
      </p>
    </form>
  );
}
