'use client';

import { useEffect, useRef, useState } from 'react';
import { Trash2, X } from 'lucide-react';

interface Props {
  onClose: () => void;
  onClear: () => void;
  hasMessages: boolean;
}

const ICON_BTN =
  'flex h-[30px] w-[30px] items-center justify-center rounded-[8px] border border-[var(--border)] text-[var(--text-muted)] transition-colors duration-200 hover:border-[var(--border-strong)] hover:text-[var(--text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-bright)]';

export function ChatHeader({ onClose, onClear, hasMessages }: Props) {
  const [confirming, setConfirming] = useState(false);
  const clearRef = useRef<HTMLButtonElement>(null);
  const yesRef = useRef<HTMLButtonElement>(null);
  const wasConfirming = useRef(false);

  // Confirm swaps the trash button for Yes/No. Move focus with it and hand it back.
  useEffect(() => {
    if (confirming) {
      wasConfirming.current = true;
      yesRef.current?.focus();
    } else if (wasConfirming.current) {
      wasConfirming.current = false;
      clearRef.current?.focus();
    }
  }, [confirming]);

  return (
    <header className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3.5">
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--primary)] text-[15px] font-medium text-[var(--primary-foreground)]"
        >
          C
        </span>
        <div className="leading-tight">
          <p className="text-[16px] font-medium tracking-tight text-[var(--text)]">
            Product assistant
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--success)]" aria-hidden="true" />
            Replies in seconds
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        {confirming ? (
          <div className="flex items-center gap-1.5 text-[11px]">
            <span className="text-[var(--text-muted)]">Clear chat?</span>
            <button
              ref={yesRef}
              type="button"
              onClick={() => {
                onClear();
                setConfirming(false);
              }}
              className="rounded-[6px] border border-[var(--border-strong)] px-2 py-1 text-[var(--text)] transition-colors duration-200 hover:border-[var(--border-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-bright)]"
            >
              Yes
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="rounded-[6px] border border-[var(--border)] px-2 py-1 text-[var(--text-muted)] transition-colors duration-200 hover:border-[var(--border-strong)] hover:text-[var(--text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-bright)]"
            >
              No
            </button>
          </div>
        ) : (
          <button
            ref={clearRef}
            type="button"
            onClick={() => setConfirming(true)}
            disabled={!hasMessages}
            aria-label="Clear conversation"
            className={`${ICON_BTN} disabled:pointer-events-none disabled:opacity-35`}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        )}

        <button
          type="button"
          onClick={onClose}
          aria-label="Close product assistant"
          className={ICON_BTN}
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
