import { MagneticButton } from '@/components/ui/MagneticButton';
import { Reveal } from '@/components/motion/Reveal';

const MASK = 'radial-gradient(60% 70% at 50% 40%, black, transparent)';

export function CTASection() {
  return (
    <section className="relative overflow-hidden border-y border-[var(--border)] py-24 md:py-32">
      <div aria-hidden="true" className="surface-fade pointer-events-none absolute inset-0" />
      <div
        aria-hidden="true"
        className="grid-lines pointer-events-none absolute inset-0 opacity-60"
        style={{ WebkitMaskImage: MASK, maskImage: MASK }}
      />

      <Reveal className="container-x relative flex flex-col items-center text-center">
        <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
          The shelf
        </p>
        <h2 className="mt-4 max-w-[16ch] text-h2 font-medium tracking-[-0.035em] text-[var(--text)]">
          Start with the one you need.
        </h2>
        <p className="mx-auto mt-4 max-w-[52ch] text-[15px] leading-[1.6] text-[var(--text-secondary)]">
          Six products, one checkout, no subscription. Buy it, download it, get back to work.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <MagneticButton href="/#products" variant="primary">
            Browse products
          </MagneticButton>
          <MagneticButton href="/#faq" variant="ghost">
            Read the FAQ
          </MagneticButton>
        </div>
      </Reveal>
    </section>
  );
}
