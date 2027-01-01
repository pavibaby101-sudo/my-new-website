'use client';

import { motion } from 'framer-motion';
import { StaggerGroup } from '@/components/motion/StaggerGroup';
import { fadeUp } from '@/components/motion/variants';

const ITEMS = [
  { title: 'One-time purchase', body: 'No subscription, no account' },
  { title: 'Instant download', body: 'Files unlock at payment confirmation' },
  { title: 'Lifetime updates', body: 'Every future edition included' },
];

export function TrustStrip() {
  return (
    <section aria-label="What every purchase includes" className="pb-16 md:pb-20">
      <div className="container-x">
        <StaggerGroup className="grid border-y border-[var(--border)] md:grid-cols-3">
          {ITEMS.map(({ title, body }, i) => (
            <motion.div
              key={title}
              variants={fadeUp}
              className={[
                'py-6 pr-7',
                i === 0
                  ? 'pl-0'
                  : 'border-t border-[var(--border)] pl-0 md:border-l md:border-t-0 md:pl-7',
              ].join(' ')}
            >
              <div className="text-[15px] font-medium tracking-[-0.01em] text-[var(--text)]">
                {title}
              </div>
              <p className="mt-1 text-[12.5px] text-[var(--text-muted)]">{body}</p>
            </motion.div>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
}
