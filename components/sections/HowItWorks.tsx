'use client';

import { motion } from 'framer-motion';
import { Reveal } from '@/components/motion/Reveal';
import { StaggerGroup } from '@/components/motion/StaggerGroup';
import { fadeUp } from '@/components/motion/variants';
import { cn } from '@/lib/cn';

const STEPS = [
  {
    title: 'Pick a product',
    body: 'Every page lists exactly what is inside — file types, formats, and what you get. Decide before you pay, not after.',
  },
  {
    title: 'Pay with Razorpay',
    body: 'UPI, cards, netbanking or wallets on our secure order page. Your card details never touch this site.',
  },
  {
    title: 'Download immediately',
    body: 'The moment payment is confirmed, your download page opens with the files — and the link stays yours.',
  },
];

export function HowItWorks() {
  return (
    <section
      id="how"
      className="relative border-t border-[var(--border)] py-24 md:py-32"
    >
      <div className="container-x">
        <Reveal>
          <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
            How it works
          </p>
          <h2 className="mt-3 text-h2 font-medium tracking-[-0.035em] text-[var(--text)]">
            Three steps, no account.
          </h2>
        </Reveal>

        <StaggerGroup className="mt-12 grid border-t border-[var(--border)] md:grid-cols-3">
          {STEPS.map(({ title, body }, i) => (
            <motion.div
              key={title}
              variants={fadeUp}
              className={cn(
                'pb-2 pt-6',
                i === 0
                  ? 'pr-6'
                  : 'border-t border-[var(--border)] md:border-l md:border-t-0 md:pl-6 md:pr-6',
              )}
            >
              <span className="block font-mono text-[10.5px] tracking-[0.18em] text-[var(--accent)]">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-4 text-[21px] font-medium leading-[1.15] tracking-[-0.025em] text-[var(--text)]">
                {title}
              </h3>
              <p className="mt-2 text-[13.5px] leading-[1.6] text-[var(--text-secondary)]">
                {body}
              </p>
            </motion.div>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
}
