'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  CreditCard,
  Landmark,
  Lock,
  ShieldCheck,
  Smartphone,
  Terminal,
  Wallet,
} from 'lucide-react';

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

const METHODS: Array<{ label: string; Icon: typeof Smartphone }> = [
  { label: 'UPI', Icon: Smartphone },
  { label: 'Cards', Icon: CreditCard },
  { label: 'Netbanking', Icon: Landmark },
  { label: 'Wallets', Icon: Wallet },
];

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
    <form onSubmit={onSubmit} noValidate className="liquid-glass co-pay">
      <span className="co-pay-glow" aria-hidden="true" />

      <div className="flex items-center justify-between gap-3">
        <h2 className="co-pay-title">Pay with Razorpay</h2>
        <span className="co-secure-pill">
          <Lock className="h-3 w-3" aria-hidden="true" />
          Secure
        </span>
      </div>
      <p className="co-pay-sub">
        UPI, cards, netbanking and wallets. Your details go straight to Razorpay — this site
        never sees your card number.
      </p>

      <ul className="co-methods" aria-label="Supported payment methods">
        {METHODS.map(({ label, Icon }) => (
          <li key={label} className="co-chip">
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            {label}
          </li>
        ))}
      </ul>

      <div className="mt-6 grid gap-4">
        <div>
          <label htmlFor="ck-name" className="co-label">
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
            className="co-field mt-2"
            disabled={busy}
          />
          {errors.name ? (
            <p className="mt-1.5 text-[11.5px] text-[#e8a08c]">{errors.name}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="ck-email" className="co-label">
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
            className="co-field mt-2"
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
          <label htmlFor="ck-phone" className="co-label">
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
            className="co-field mt-2"
            disabled={busy}
          />
        </div>
      </div>

      {devMode ? (
        <div className="co-devnote mt-5">
          <span className="co-devnote-dot" aria-hidden="true" />
          <Terminal className="co-devnote-icon h-4 w-4" aria-hidden="true" />
          <p>
            <strong className="font-medium text-[#f5f2ea]">Developer mode</strong> — Razorpay keys
            are not configured. Clicking pay completes a simulated checkout and continues to the
            success page.
          </p>
        </div>
      ) : null}

      <button type="submit" disabled={busy} aria-busy={busy} className="co-pay-btn mt-6">
        <span className="co-pay-label">
          {busy
            ? phase === 'verifying'
              ? 'Processing payment…'
              : 'Opening Razorpay…'
            : devMode
              ? `Pay ${formatPaise(summary.amountPaise)} · complete simulated payment`
              : `Pay ${formatPaise(summary.amountPaise)} securely with Razorpay`}
        </span>
        <span className="co-pay-orb" aria-hidden="true">
          {busy ? (
            <span className="co-pay-spinner" />
          ) : (
            <ArrowRight className="h-4 w-4" strokeWidth={2.4} />
          )}
        </span>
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

      <p className="co-trust">
        <ShieldCheck className="inline h-3.5 w-3.5 -translate-y-px" aria-hidden="true" /> 256-bit
        SSL · Instant download after payment · GST invoice by email
      </p>
    </form>
  );
}
