import { Reveal } from '@/components/motion/Reveal';
import { Accordion, type AccordionItem } from '@/components/ui/Accordion';

const FAQ_ITEMS: AccordionItem[] = [
  {
    id: 'files',
    question: 'How do I receive my files?',
    answer:
      'The moment payment is confirmed, your browser lands on a download page with the files — PDF + EPUB or ZIP — and a receipt is emailed to you. Keep that link; it re-downloads any time.',
  },
  {
    id: 'secure',
    question: 'Is checkout secure?',
    answer:
      'Payments are processed securely by Razorpay (UPI, Cards, Netbanking, Wallets). We never see or store your card details.',
  },
  {
    id: 'refund',
    question: 'Can I get a refund?',
    answer:
      'These are digital files, so sales are final once downloaded. If something is broken or missing, email us and we will fix it or refund it.',
  },
  {
    id: 'updates',
    question: 'Do I get future updates?',
    answer:
      'Yes. Every product includes free updates for the current edition, and you get an email when a new version lands in your library.',
  },
  {
    id: 'help',
    question: 'What if I need help?',
    answer:
      'Ask the assistant in the bottom-right corner, or email hello@cinder.example. A person replies within one working day.',
  },
];

export function FAQ() {
  return (
    <section
      id="faq"
      className="relative border-t border-[var(--border)] py-24 md:py-32"
    >
      <div className="container-x grid gap-12 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        <div>
          <Reveal>
            <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
              FAQ
            </p>
            <h2 className="mt-3 text-h2 font-medium tracking-[-0.035em] text-[var(--text)]">
              Questions, answered.
            </h2>
            <p className="mt-4 max-w-[38ch] text-small leading-relaxed text-[var(--text-secondary)]">
              The short version of how buying works here. Anything else, ask the assistant.
            </p>
          </Reveal>
        </div>

        <div className="min-w-0">
          <Accordion items={FAQ_ITEMS} defaultOpenId={FAQ_ITEMS[0]?.id} />
        </div>
      </div>
    </section>
  );
}
