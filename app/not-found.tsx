import Link from 'next/link';

const PILL_PRIMARY =
  'inline-flex h-12 items-center justify-center rounded-full bg-primary px-6 text-[14px] font-medium text-black transition-colors duration-200 hover:bg-[var(--accent-bright)]';
const PILL_SECONDARY =
  'inline-flex h-12 items-center justify-center rounded-full border border-[var(--border-strong)] bg-transparent px-6 text-[14px] font-medium text-[var(--text)] transition-colors duration-200 hover:border-[var(--border-accent)] hover:bg-[var(--bg-card-hover)]';

export default function NotFound() {
  return (
    <div className="container-x pb-24 pt-10 md:pb-32 md:pt-14">
      <Link
        href="/"
        className="inline-flex items-baseline text-[19px] font-medium leading-none tracking-[-0.03em] text-[var(--text)] transition-colors duration-200 hover:text-[var(--accent-bright)]"
      >
        Cinder<span className="text-[var(--primary)]">*</span>
      </Link>

      <div className="mt-8 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-card)] px-6 py-14 md:px-14 md:py-20">
        <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
          404
        </p>
        <h1 className="mt-6 max-w-[18ch] text-[clamp(2.4rem,4.6vw,3.75rem)] font-medium leading-[1.02] tracking-[-0.03em] text-[var(--text)]">
          This page <span className="text-[var(--accent-bright)]">moved on.</span>
        </h1>
        <p className="mt-5 max-w-[46ch] text-[16px] leading-relaxed text-[var(--text-secondary)]">
          The link is dead or the page was renamed. The products are still where you left them.
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-3">
          <Link href="/" className={PILL_PRIMARY}>
            Back home
          </Link>
          <Link href="/#products" className={PILL_SECONDARY}>
            Browse the shelf
          </Link>
        </div>
      </div>
    </div>
  );
}
