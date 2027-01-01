'use client';

import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { EASE, DURATION } from '@/lib/motion';
import { cn } from '@/lib/cn';

export interface AccordionItem {
  id: string;
  question: string;
  answer: string;
}

interface Props {
  items: AccordionItem[];
  defaultOpenId?: string;
}

export function Accordion({ items, defaultOpenId }: Props) {
  const [openId, setOpenId] = useState<string | null>(defaultOpenId ?? null);
  const triggers = useRef<Array<HTMLButtonElement | null>>([]);

  const onKeyDown = (e: React.KeyboardEvent, index: number) => {
    const count = items.length;
    let next = -1;

    if (e.key === 'ArrowDown') next = (index + 1) % count;
    if (e.key === 'ArrowUp') next = (index - 1 + count) % count;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = count - 1;

    if (next >= 0) {
      e.preventDefault();
      triggers.current[next]?.focus();
    }
  };

  return (
    <div className="border-t border-[var(--border)]">
      {items.map((item, index) => {
        const open = openId === item.id;
        const triggerId = `faq-trigger-${item.id}`;
        const panelId = `faq-panel-${item.id}`;

        return (
          <div key={item.id} className="border-b border-[var(--border)]">
            <h3>
              <button
                ref={(el) => {
                  triggers.current[index] = el;
                }}
                id={triggerId}
                type="button"
                aria-expanded={open}
                aria-controls={open ? panelId : undefined}
                onClick={() => setOpenId(open ? null : item.id)}
                onKeyDown={(e) => onKeyDown(e, index)}
                className="group flex w-full items-center justify-between gap-6 py-5 text-left"
              >
                <span className="text-[17px] font-medium tracking-[-0.015em] text-[var(--text)] transition-colors duration-300 group-hover:text-[var(--accent-bright)]">
                  {item.question}
                </span>
                <span
                  aria-hidden="true"
                  className="relative block h-3.5 w-3.5 shrink-0 text-[var(--accent)]"
                >
                  <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-current" />
                  <span
                    className={cn(
                      'absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-current transition-transform duration-300 ease-[var(--ease-out-expo)]',
                      open && 'rotate-90',
                    )}
                  />
                </span>
              </button>
            </h3>

            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={triggerId}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: DURATION.standard, ease: EASE.outExpo }}
                  className="overflow-hidden"
                >
                  <p className="max-w-[62ch] pb-5 pr-8 text-[14.5px] leading-relaxed text-[var(--text-secondary)]">
                    {item.answer}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
