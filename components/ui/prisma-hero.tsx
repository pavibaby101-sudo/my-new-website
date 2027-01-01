'use client';

import { motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useRef, type MouseEvent } from 'react';
import { useBurnAwayTransition } from '@/components/motion/BurnAwayTransitionProvider';

/* ---------------- WordsPullUp ---------------- */
interface WordsPullUpProps {
  text: string;
  className?: string;
  showAsterisk?: boolean;
  style?: React.CSSProperties;
}

export const WordsPullUp = ({
  text,
  className = '',
  showAsterisk = false,
  style,
}: WordsPullUpProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const words = text.split(' ');

  return (
    <div ref={ref} className={`inline-flex flex-wrap ${className}`} style={style}>
      {words.map((word, i) => {
        const isLast = i === words.length - 1;
        return (
          <motion.span
            key={i}
            initial={reduce ? { opacity: 0 } : { y: 24, opacity: 0 }}
            animate={isInView ? { y: 0, opacity: 1 } : undefined}
            transition={{ duration: 0.6, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="inline-block relative"
            style={{ marginRight: isLast ? 0 : '0.25em' }}
          >
            {word}
            {showAsterisk && isLast && (
              <span className="absolute top-[0.62em] -right-[0.28em] text-[0.28em] font-normal">
                *
              </span>
            )}
          </motion.span>
        );
      })}
    </div>
  );
};

/* ---------------- WordsPullUpMultiStyle ---------------- */
interface Segment {
  text: string;
  className?: string;
}

interface WordsPullUpMultiStyleProps {
  segments: Segment[];
  className?: string;
  style?: React.CSSProperties;
}

export const WordsPullUpMultiStyle = ({
  segments,
  className = '',
  style,
}: WordsPullUpMultiStyleProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });
  const reduce = useReducedMotion();

  const words: { word: string; className?: string }[] = [];
  segments.forEach((seg) => {
    seg.text.split(' ').forEach((w) => {
      if (w) words.push({ word: w, className: seg.className });
    });
  });

  return (
    <div ref={ref} className={`inline-flex flex-wrap justify-center ${className}`} style={style}>
      {words.map((w, i) => (
        <motion.span
          key={i}
          initial={reduce ? { opacity: 0 } : { y: 20, opacity: 0 }}
          animate={isInView ? { y: 0, opacity: 1 } : undefined}
          transition={{ duration: 0.6, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
          className={`inline-block ${w.className ?? ''}`}
          style={{ marginRight: '0.25em' }}
        >
          {w.word}
        </motion.span>
      ))}
    </div>
  );
};

/* ---------------- Hero ---------------- */
const navItems = [
  { label: 'Products', href: '#products' },
  { label: 'How it works', href: '#how' },
  { label: 'FAQ', href: '#faq' },
];

const HERO_VIDEO =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260405_170732_8a9ccda6-5cff-4628-b164-059c500a2b41.mp4';

const PrismaHero = () => {
  const reduce = useReducedMotion();
  const { runBurnToProducts } = useBurnAwayTransition();

  const burnToProducts = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX || rect.left + rect.width / 2;
    const y = e.clientY || rect.top + rect.height / 2;
    runBurnToProducts({ x, y });
  };

  return (
    <section id="top" className="h-[100svh] min-h-[620px] w-full p-2 md:p-4">
      <div className="relative h-full w-full overflow-hidden rounded-2xl bg-black md:rounded-[2rem]">
        {/* Background video — still frame for reduced-motion users */}
        {reduce ? (
          <div
            aria-hidden="true"
            className="absolute inset-0 h-full w-full"
            style={{
              background:
                'radial-gradient(120% 90% at 30% 20%, #1c1b16 0%, #0a0a09 55%, #050505 100%)',
            }}
          />
        ) : (
          <video
            aria-hidden="true"
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            className="absolute inset-0 h-full w-full object-cover"
            src={HERO_VIDEO}
          />
        )}

        {/* Noise overlay */}
        <div className="noise-overlay pointer-events-none absolute inset-0 opacity-[0.55] mix-blend-overlay" />

        {/* Gradient overlay */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/35 via-black/10 to-black/75" />

        {/* Top-center pill navbar */}
        <nav aria-label="Primary" className="absolute left-1/2 top-0 z-20 -translate-x-1/2">
          <div className="flex items-center gap-5 rounded-b-2xl bg-black px-5 py-2.5 sm:gap-8 md:gap-12 md:rounded-b-3xl md:px-8 md:py-3">
            <a
              href="#top"
              className="whitespace-nowrap text-xs font-semibold tracking-tight md:text-sm"
              style={{ color: '#E1E0CC' }}
            >
              Cinder*
            </a>
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="whitespace-nowrap text-[11px] transition-colors sm:text-xs md:text-sm"
                style={{ color: 'rgba(225, 224, 204, 0.78)' }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#E1E0CC')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(225, 224, 204, 0.78)')}
                onClick={item.href === '#products' ? burnToProducts : undefined}
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>

        {/* Bottom editorial hero content */}
        <div className="absolute bottom-0 left-0 right-0 z-10 px-4 pb-4 sm:px-6 md:px-10 md:pb-6">
          <div className="grid grid-cols-12 items-end gap-4">
            {/* Massive wordmark */}
            <div className="col-span-12 lg:col-span-8">
              <h1
                className="font-sans font-medium leading-[0.85] tracking-[-0.07em] text-[28vw] sm:text-[25vw] md:text-[23vw] lg:text-[20vw] xl:text-[19.5vw]"
                style={{ color: '#E1E0CC' }}
              >
                <WordsPullUp text="Cinder" showAsterisk />
              </h1>
            </div>

            {/* Subcopy + CTA */}
            <div className="col-span-12 flex flex-col gap-5 pb-4 lg:col-span-4 lg:pb-10">
              <motion.p
                initial={reduce ? { opacity: 0 } : { y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="max-w-md text-xs leading-relaxed sm:text-sm md:text-base"
                style={{ color: 'rgba(225, 224, 204, 0.78)' }}
              >
                A curated shelf of hand-built digital products for designers and developers.
                Pay once through Razorpay — UPI or cards — and get the files instantly.
              </motion.p>

              <motion.a
                href="#products"
                onClick={burnToProducts}
                initial={reduce ? { opacity: 0 } : { y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="group inline-flex items-center gap-2 self-start rounded-full bg-primary py-1 pl-5 pr-1 text-sm font-medium text-black transition-all hover:gap-3 sm:text-base"
              >
                Browse products
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-black transition-transform group-hover:scale-110 sm:h-10 sm:w-10">
                  <ArrowRight className="h-4 w-4" style={{ color: '#E1E0CC' }} />
                </span>
              </motion.a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export { PrismaHero };
