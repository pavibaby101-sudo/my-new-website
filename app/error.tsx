'use client';

import { useEffect } from 'react';
import { RefreshCw } from 'lucide-react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') {
      // eslint-disable-next-line no-console
      console.error(error);
    }
  }, [error]);

  return (
    <div className="container-x pb-24 pt-10 md:pb-32 md:pt-14">
      <div className="flex flex-col items-center rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-card)] px-6 py-16 text-center md:py-24">
        <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
          Something broke
        </p>
        <h1 className="mt-4 text-h1 text-[var(--text)]">That page hit a snag.</h1>
        <p className="measure mt-4 text-body-lg text-[var(--text-secondary)]">
          The error was caught before it reached the rest of the site. Try that page again.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-[14px] font-medium text-black transition-colors duration-200 hover:bg-[var(--accent-bright)]"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Try again
        </button>
      </div>
    </div>
  );
}
