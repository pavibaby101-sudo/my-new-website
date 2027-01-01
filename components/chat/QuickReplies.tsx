'use client';

const CHIPS = [
  "What's included?",
  'How do I get the files?',
  'Is it secure?',
  'Refund policy?',
];

export function QuickReplies({ onPick }: { onPick: (text: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2 px-4 pb-1 pt-2">
      {CHIPS.map((chip) => (
        <button
          key={chip}
          type="button"
          onClick={() => onPick(chip)}
          className="rounded-full border border-[var(--border)] bg-transparent px-3 py-1.5 text-[11px] text-[var(--text)] transition-colors duration-200 hover:border-[var(--border-accent)] hover:text-[var(--accent-bright)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-bright)]"
        >
          {chip}
        </button>
      ))}
    </div>
  );
}
