'use client';

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react';
import gsap from 'gsap';
import { ArrowRight, Check, Heart, X } from 'lucide-react';

import { formatInr } from '@/lib/format';
import { cn } from '@/lib/cn';
import { BurnCheckoutTransition } from '@/components/motion/BurnCheckoutTransition';
import { BURN_ERROR_MESSAGE, useBurnCheckout } from '@/hooks/useBurnCheckout';
import { editionTheme, type ResolvedEditionTheme } from '@/lib/edition-themes';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { useLockBodyScroll } from '@/hooks/useLockBodyScroll';
import { Spinner } from '@/components/ui/Spinner';
import { BookCoverArt } from '@/components/products/BookCoverArt';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export type EditionVariant = {
  /** e.g. "Cobalt", "Cloud", "Onyx", "Obsidian" */
  name: string;
  /** CSS color for the swatch circle. */
  swatch: string;
  /** Deep wash colour behind the stage (overrides the preset). */
  tint?: string;
  /** Radial spotlight core + giant word colour (overrides the preset). */
  glow?: string;
  /** Optional transparent 3D book mockup replacing the CSS cover. */
  src?: string;
  /** CSS background for the procedural cover. */
  coverBg?: string;
  /** Text colour on the procedural cover. */
  coverInk?: string;
  /** Short subtitle printed on the cover. */
  coverTagline?: string;
  /** License labels that cannot be bought with this edition. */
  unavailableTiers?: string[];
};

export type LicenseTier = {
  /** "Personal", "Commercial", "Extended" */
  label: string;
  subtitle?: string;
  /** Price in whole INR. */
  price: number;
  rating?: number;
  reviews?: number;
  instantDelivery?: boolean;
};

export interface ChapterPreview {
  number: string;
  title: string;
  excerpt?: string;
}

export interface DigitalProductHeroProps {
  productId: string;
  productSlug: string;
  title: string;
  subtitle?: string;
  format?: string;
  description?: string;
  editions: EditionVariant[];
  licenses: LicenseTier[];
  chapters?: ChapterPreview[];
  rating?: number;
  reviews?: number;
  className?: string;
}

const FALLBACK_EDITION: EditionVariant = {
  name: 'Obsidian',
  swatch: '#3F3E3A',
  tint: '#6E5A3B',
  glow: '#C9A46B',
  coverBg: '#141311',
  coverInk: '#E1E0CC',
};

const FALLBACK_LICENSE: LicenseTier = {
  label: 'Personal',
  subtitle: 'Single reader',
  price: 499,
  rating: 4.9,
  reviews: 0,
  instantDelivery: true,
};

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const REST_ROTATION_Y = -22;
const REST_ROTATION_X = 4;
const LOUPE_SIZE = 168;
const LOUPE_ZOOM = 2.2;
const REFLECTION_OPACITY = 0.26;

/* ------------------------------------------------------------------ */
/*  Rating stars                                                       */
/* ------------------------------------------------------------------ */

function Stars({ rating }: { rating: number }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex items-center gap-[3px] text-[#f4f2ed]"
    >
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, rating - i));
        return (
          <span key={i} className="relative block h-[13px] w-[13px]">
            <svg
              viewBox="0 0 24 24"
              className="absolute inset-0 h-full w-full text-[rgba(244,242,237,0.34)]"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4 6.2 20.5l1.1-6.5L2.6 9.4l6.5-.9L12 2.6z" />
            </svg>
            <span
              className="absolute inset-0 overflow-hidden"
              style={{ width: `${fill * 100}%` }}
            >
              <svg
                viewBox="0 0 24 24"
                className="h-full w-[13px] text-[#f4f2ed]"
                fill="currentColor"
              >
                <path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4 6.2 20.5l1.1-6.5L2.6 9.4l6.5-.9L12 2.6z" />
              </svg>
            </span>
          </span>
        );
      })}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Gallery modal (chapters / inside pages)                            */
/* ------------------------------------------------------------------ */

function GalleryModal({
  open,
  focusIndex,
  title,
  chapters,
  zoom,
  onToggleZoom,
  onStep,
  onClose,
}: {
  open: boolean;
  focusIndex: number | null;
  title: string;
  chapters: ChapterPreview[];
  zoom: boolean;
  onToggleZoom: () => void;
  onStep: (dir: number) => void;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  useFocusTrap(panelRef, open, onClose);
  useLockBodyScroll(open);

  useEffect(() => {
    if (!open || focusIndex == null) return;
    const chapter = chapters[focusIndex];
    if (!chapter) return;
    const el = panelRef.current?.querySelector<HTMLElement>(
      `[data-chapter-num="${chapter.number}"]`,
    );
    el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [open, focusIndex, chapters]);

  if (!open) return null;

  return (
    <div
      className="dp-modal-overlay fixed inset-0 z-[100] flex items-end justify-center bg-black/70 p-3 backdrop-blur-[6px] sm:items-center sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="presentation"
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="dp-gallery-title"
        tabIndex={-1}
        className="dp-modal relative max-h-[86vh] w-full max-w-3xl overflow-y-auto rounded-[18px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-5 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.95)] outline-none sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
              Inside the book
            </p>
            <h2
              id="dp-gallery-title"
              className="mt-2 text-[24px] font-medium leading-[1.05] tracking-[-0.03em] text-[var(--text)] sm:text-[28px]"
            >
              {title}
            </h2>
            <p className="mt-2 text-[12.5px] text-[var(--text-muted)]">
              {chapters.length} chapter{chapters.length === 1 ? '' : 's'} · PDF + EPUB · typeset
              preview
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close chapter preview"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border)] text-[var(--text)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-card-hover)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onStep(-1)}
            aria-label="Previous chapter"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] text-[var(--text)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-card-hover)]"
          >
            <ArrowRight className="h-4 w-4 rotate-180" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onStep(1)}
            aria-label="Next chapter"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] text-[var(--text)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-card-hover)]"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <span className="ml-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
            {focusIndex != null && chapters[focusIndex]
              ? `Page ${focusIndex + 1} / ${chapters.length}`
              : 'Use ← → to step'}
          </span>
          <button
            type="button"
            onClick={onToggleZoom}
            aria-pressed={zoom}
            className={cn(
              'ml-auto rounded-full border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors',
              zoom
                ? 'border-[var(--border-accent)] bg-[rgba(225,224,204,0.08)] text-[var(--text)]'
                : 'border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text)]',
            )}
          >
            {zoom ? 'Zoom 100%' : 'Zoom in'}
          </button>
        </div>

        <div className={cn('mt-5 grid gap-3', zoom ? 'sm:grid-cols-1' : 'sm:grid-cols-2')}>
          {chapters.map((chapter, i) => (
            <article
              key={`${chapter.number}-${chapter.title}`}
              data-chapter-num={chapter.number}
              className={cn(
                'dp-chapter rounded-[12px] border border-[var(--border)] bg-[var(--bg-card)] p-4',
                focusIndex === i && 'dp-chapter-focus',
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                  Chapter {chapter.number}
                </span>
                <span className="h-px flex-1 bg-[var(--border)]" aria-hidden="true" />
                <span className="font-mono text-[9.5px] tabular-nums tracking-[0.1em] text-[var(--text-subtle)]">
                  {String(i + 1).padStart(2, '0')}
                </span>
              </div>
              <h3
                className={cn(
                  'mt-3 font-medium leading-[1.12] tracking-[-0.022em] text-[var(--text)]',
                  zoom ? 'text-[23px]' : 'text-[17px]',
                )}
              >
                {chapter.title}
              </h3>
              {chapter.excerpt ? (
                <p
                  className={cn(
                    'mt-2 leading-[1.55] text-[var(--text-secondary)]',
                    zoom ? 'text-[14.5px]' : 'text-[12.5px]',
                  )}
                >
                  {chapter.excerpt}
                </p>
              ) : null}
              <div aria-hidden="true" className="mt-4 space-y-[5px]">
                <span className="block h-[3px] w-[92%] rounded-full bg-[rgba(225,224,204,0.08)]" />
                <span className="block h-[3px] w-[78%] rounded-full bg-[rgba(225,224,204,0.06)]" />
                <span className="block h-[3px] w-[56%] rounded-full bg-[rgba(225,224,204,0.05)]" />
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  The 3D book object (main + reflected copy)                         */
/* ------------------------------------------------------------------ */

function Book3D({
  edition,
  theme,
  title,
  subtitle,
  format,
  index,
  coverRef,
  sheenRef,
}: {
  edition: EditionVariant;
  theme: ResolvedEditionTheme;
  title: string;
  subtitle?: string;
  format?: string;
  index: number;
  coverRef?: RefObject<HTMLDivElement>;
  sheenRef?: RefObject<HTMLSpanElement>;
}) {
  return (
    <div className="dph-book" aria-hidden="true">
      <div className="dph-book-pages" />
      <div
        className="dph-book-cover"
        ref={coverRef}
        style={{ background: theme.coverBg, color: theme.coverInk }}
      >
        <div className="dph-book-face">
          {edition.src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={edition.src} alt="" className="dp-cover-img" draggable={false} />
          ) : (
            <BookCoverArt
              title={title}
              subtitle={subtitle}
              format={format}
              tagline={edition.coverTagline}
              index={index}
            />
          )}
        </div>
        <span className="dph-book-spine" />
        {sheenRef ? <span ref={sheenRef} className="dph-sheen" /> : null}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  DigitalProductHero                                                 */
/* ------------------------------------------------------------------ */

export function DigitalProductHero({
  productId,
  productSlug,
  title,
  subtitle,
  format,
  description,
  editions,
  licenses,
  chapters = [],
  rating,
  reviews,
  className,
}: DigitalProductHeroProps) {
  const reduced = useReducedMotion();

  const safeEditions = useMemo<EditionVariant[]>(
    () => (editions.length > 0 ? editions : [FALLBACK_EDITION]),
    [editions],
  );
  const safeLicenses = useMemo<LicenseTier[]>(
    () => (licenses.length > 0 ? licenses : [FALLBACK_LICENSE]),
    [licenses],
  );

  const [editionIndex, setEditionIndex] = useState(0);
  const [shownEditionIndex, setShownEditionIndex] = useState(0);
  const [swapTick, setSwapTick] = useState(0);
  const [licenseIndex, setLicenseIndex] = useState(0);

  const activeEdition = safeEditions[editionIndex] ?? safeEditions[0] ?? FALLBACK_EDITION;
  const shownEdition = safeEditions[shownEditionIndex] ?? activeEdition;
  const activeLicense = safeLicenses[licenseIndex] ?? safeLicenses[0] ?? FALLBACK_LICENSE;

  const shownTheme = useMemo(() => editionTheme(shownEdition), [shownEdition]);

  const price = activeLicense.price;
  const activeRating = activeLicense.rating ?? rating ?? 0;
  const activeReviews = activeLicense.reviews ?? reviews ?? 0;

  const pagesMatch = format?.match(/(\d+)\s*pages?/i);
  const eyebrow = pagesMatch
    ? `Digital ebook · ${pagesMatch[1]} pages`
    : 'Digital ebook · PDF + EPUB';

  /* ---------- refs ---------- */
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const swapRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const floatRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLSpanElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const reflRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
  const loupeRef = useRef<HTMLDivElement>(null);
  const loupeInnerRef = useRef<HTMLDivElement>(null);
  const priceRef = useRef<HTMLSpanElement>(null);
  const heartBurstRef = useRef<HTMLSpanElement>(null);
  const washXRef = useRef<((v: number) => void) | null>(null);
  const washYRef = useRef<((v: number) => void) | null>(null);

  const holdingRef = useRef(false);
  const outTlRef = useRef<gsap.core.Timeline | null>(null);
  const inTlRef = useRef<gsap.core.Timeline | null>(null);
  const pointerTypeRef = useRef<string>('mouse');
  const interactedRef = useRef(false);

  /* ---------- impression tracking for the hint ---------- */
  const [interacted, setInteracted] = useState(false);
  const markInteracted = useCallback(() => {
    if (interactedRef.current) return;
    interactedRef.current = true;
    setInteracted(true);
  }, []);

  /* ---------- idle float + shadow breathe ---------- */
  useEffect(() => {
    if (reduced) return;
    const float = floatRef.current;
    const shadow = shadowRef.current;
    if (!float) return;
    const ctx = gsap.context(() => {
      gsap.to(float, {
        y: -14,
        duration: 2.8,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      });
      if (shadow) {
        gsap.to(shadow, {
          scaleX: 0.86,
          opacity: 0.55,
          duration: 2.8,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
        });
      }
    });
    return () => ctx.revert();
  }, [reduced]);

  /* ---------- pointer spotlight drift (root) ---------- */
  useEffect(() => {
    if (reduced) return;
    const root = rootRef.current;
    if (!root) return;
    const xTo = gsap.quickTo(root, '--mx', { duration: 0.9, ease: 'power3.out' });
    const yTo = gsap.quickTo(root, '--my', { duration: 0.9, ease: 'power3.out' });
    washXRef.current = xTo as unknown as (v: number) => void;
    washYRef.current = yTo as unknown as (v: number) => void;
    return () => {
      washXRef.current = null;
      washYRef.current = null;
    };
  }, [reduced]);

  const onRootPointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    if (reduced || e.pointerType === 'touch') return;
    const root = rootRef.current;
    if (!root) return;
    const r = root.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return;
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
    washXRef.current?.(nx * 12);
    washYRef.current?.(ny * 8);
  };

  const onRootPointerLeave = () => {
    washXRef.current?.(0);
    washYRef.current?.(0);
  };

  /* ---------- sheen sweep ---------- */
  const playSheen = useCallback(
    (delay: number) => {
      const el = sheenRef.current;
      if (!el || reduced) return;
      gsap.killTweensOf(el);
      gsap.fromTo(
        el,
        { xPercent: -130 },
        { xPercent: 130, duration: 1.05, delay, ease: 'power2.inOut' },
      );
    },
    [reduced],
  );

  useEffect(() => {
    playSheen(0.5);
  }, [playSheen]);

  /* ---------- edition switch: out → state → in ---------- */
  const selectEdition = useCallback(
    (index: number) => {
      if (index === editionIndex || index < 0 || index >= safeEditions.length) return;
      markInteracted();
      setEditionIndex(index);

      outTlRef.current?.kill();
      inTlRef.current?.kill();

      if (reduced) {
        setShownEditionIndex(index);
        return;
      }

      const swap = swapRef.current;
      const refl = reflRef.current;
      const word = wordRef.current;
      if (!swap || !word) {
        setShownEditionIndex(index);
        setSwapTick((t) => t + 1);
        return;
      }

      const tl = gsap.timeline({
        onComplete: () => {
          setShownEditionIndex(index);
          setSwapTick((t) => t + 1);
        },
      });
      outTlRef.current = tl;
      tl.to(
        swap,
        { yPercent: -120, rotation: -6, autoAlpha: 0, duration: 0.45, ease: 'power2.in' },
        0,
      );
      if (refl) {
        tl.to(
          refl,
          { yPercent: -120, rotation: -6, opacity: 0, duration: 0.45, ease: 'power2.in' },
          0,
        );
      }
      tl.to(word, { yPercent: -70, autoAlpha: 0, duration: 0.55, ease: 'power2.in' }, 0);
    },
    [editionIndex, safeEditions.length, reduced, markInteracted],
  );

  useIsoLayoutEffect(() => {
    if (swapTick === 0) return;
    const swap = swapRef.current;
    const refl = reflRef.current;
    const word = wordRef.current;

    if (reduced) {
      if (swap) gsap.set(swap, { clearProps: 'transform,opacity,visibility' });
      if (refl) gsap.set(refl, { clearProps: 'transform,opacity,visibility' });
      if (word) gsap.set(word, { clearProps: 'transform,opacity,visibility' });
      return;
    }

    const tl = gsap.timeline();
    inTlRef.current = tl;
    if (swap) {
      tl.fromTo(
        swap,
        { yPercent: 120, rotation: 8, autoAlpha: 0 },
        {
          yPercent: 0,
          rotation: 0,
          autoAlpha: 1,
          duration: 0.7,
          ease: 'back.out(1.25)',
        },
        0,
      );
    }
    if (refl) {
      tl.fromTo(
        refl,
        { yPercent: 120, rotation: 8, opacity: 0 },
        {
          yPercent: 0,
          rotation: 0,
          opacity: REFLECTION_OPACITY,
          duration: 0.7,
          ease: 'back.out(1.25)',
        },
        0,
      );
    }
    if (word) {
      tl.fromTo(
        word,
        { yPercent: 70, autoAlpha: 0 },
        { yPercent: 0, autoAlpha: 1, duration: 0.85, ease: 'power3.out' },
        0,
      );
    }
    playSheen(0.55);
    return () => {
      tl.kill();
    };
  }, [swapTick, reduced, playSheen]);

  useEffect(
    () => () => {
      outTlRef.current?.kill();
      inTlRef.current?.kill();
    },
    [],
  );

  /* ---------- price roll on license change ---------- */
  const prevPriceRef = useRef(price);
  useIsoLayoutEffect(() => {
    const el = priceRef.current;
    const from = prevPriceRef.current;
    prevPriceRef.current = price;
    if (!el || from === price || reduced) return;
    const obj = { v: from };
    const tween = gsap.to(obj, {
      v: price,
      duration: 0.45,
      ease: 'power2.out',
      onUpdate: () => {
        el.textContent = formatInr(Math.round(obj.v));
      },
      onComplete: () => {
        el.textContent = formatInr(price);
      },
    });
    return () => {
      tween.kill();
    };
  }, [price, reduced]);

  /* ---------- pointer tilt + loupe ---------- */
  const updateLoupe = (clientX: number, clientY: number) => {
    const cover = coverRef.current;
    const loupe = loupeRef.current;
    const inner = loupeInnerRef.current;
    const stage = stageRef.current;
    if (!cover || !loupe || !inner || !stage) return;

    const r = cover.getBoundingClientRect();
    const sr = stage.getBoundingClientRect();
    const px = clientX - r.left;
    const py = clientY - r.top;
    if (px < 0 || py < 0 || px > r.width || py > r.height) {
      loupe.style.opacity = '0';
      return;
    }

    if (inner.childElementCount === 0) {
      const clone = cover.cloneNode(true) as HTMLElement;
      clone.style.inset = '0';
      clone.style.boxShadow = 'none';
      inner.appendChild(clone);
    }

    loupe.style.left = `${clientX - sr.left - LOUPE_SIZE / 2}px`;
    loupe.style.top = `${clientY - sr.top - LOUPE_SIZE / 2}px`;
    loupe.style.opacity = '1';
    inner.style.width = `${r.width}px`;
    inner.style.height = `${r.height}px`;
    inner.style.transform = `translate(${LOUPE_SIZE / 2 - px * LOUPE_ZOOM}px, ${
      LOUPE_SIZE / 2 - py * LOUPE_ZOOM
    }px) scale(${LOUPE_ZOOM})`;
  };

  const onStagePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    markInteracted();
    if (holdingRef.current) {
      updateLoupe(e.clientX, e.clientY);
      return;
    }
    if (reduced || e.pointerType === 'touch') return;
    const stage = stageRef.current;
    const tilt = tiltRef.current;
    if (!stage || !tilt) return;
    const r = stage.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
    gsap.to(tilt, {
      rotationY: REST_ROTATION_Y + nx * 12,
      rotationX: REST_ROTATION_X - ny * 7,
      duration: 0.7,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  };

  const releaseHold = () => {
    if (!holdingRef.current) return;
    holdingRef.current = false;
    const loupe = loupeRef.current;
    if (loupe) loupe.style.opacity = '0';
    if (tiltRef.current && !reduced) {
      gsap.to(tiltRef.current, {
        rotationX: REST_ROTATION_X,
        rotationY: REST_ROTATION_Y,
        duration: 0.5,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }
  };

  const onStagePointerLeave = () => {
    releaseHold();
    if (tiltRef.current && !reduced) {
      gsap.to(tiltRef.current, {
        rotationX: REST_ROTATION_X,
        rotationY: REST_ROTATION_Y,
        duration: 0.8,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }
  };

  const onStagePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    pointerTypeRef.current = e.pointerType;
    markInteracted();
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const cover = coverRef.current;
    if (!cover || !cover.contains(e.target as Node)) return;
    holdingRef.current = true;
    const tilt = tiltRef.current;
    if (tilt && !reduced) {
      gsap.to(tilt, {
        rotationX: REST_ROTATION_X,
        rotationY: REST_ROTATION_Y,
        duration: 0.35,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }
    updateLoupe(e.clientX, e.clientY);
  };

  const onStageClick = () => {
    if (pointerTypeRef.current === 'touch' && chapters.length > 0) openGallery(0);
  };

  useEffect(() => {
    const up = () => releaseHold();
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    window.addEventListener('blur', up);
    return () => {
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      window.removeEventListener('blur', up);
    };
    // releaseHold only reads refs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------- wishlist heart + burst ---------- */
  const [liked, setLiked] = useState(false);
  const onHeart = () => {
    const next = !liked;
    setLiked(next);
    if (!next || reduced) return;
    const host = heartBurstRef.current;
    if (!host) return;
    for (let i = 0; i < 8; i++) {
      const dot = document.createElement('span');
      dot.className = 'dp-heart-dot';
      host.appendChild(dot);
      const angle = (Math.PI * 2 * i) / 8 + Math.random() * 0.5;
      const dist = 20 + Math.random() * 14;
      gsap.fromTo(
        dot,
        { x: 0, y: 0, scale: 1, opacity: 1 },
        {
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist,
          scale: 0.3,
          opacity: 0,
          duration: 0.62,
          ease: 'power2.out',
          onComplete: () => dot.remove(),
        },
      );
    }
  };

  /* ---------- gallery modal ---------- */
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryFocus, setGalleryFocus] = useState<number | null>(null);
  const [galleryZoom, setGalleryZoom] = useState(false);
  const openGallery = (i: number | null) => {
    setGalleryFocus(i);
    setGalleryOpen(true);
  };
  const closeGallery = useCallback(() => setGalleryOpen(false), []);
  const stepGallery = useCallback(
    (dir: number) => {
      setGalleryFocus((cur) => {
        const n = chapters.length;
        if (n === 0) return cur;
        if (cur == null) return 0;
        return (cur + dir + n) % n;
      });
    },
    [chapters.length],
  );

  useEffect(() => {
    if (!galleryOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepGallery(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepGallery(-1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [galleryOpen, stepGallery]);

  /* ---------- buy flow ---------- */
  const [buyState, setBuyState] = useState<'idle' | 'busy' | 'done'>('idle');
  const [toast, setToast] = useState<{
    id: number;
    message: string;
    tone: 'info' | 'error';
  } | null>(null);
  const toastTimer = useRef<number | null>(null);

  const showToast = useCallback((message: string, tone: 'info' | 'error' = 'info') => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), message, tone });
    toastTimer.current = window.setTimeout(
      () => setToast(null),
      tone === 'error' ? 4200 : 2600,
    );
  }, []);

  useEffect(
    () => () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    },
    [],
  );

  // Click-to-burn: the WebGL fire starts from the Buy button's centre while the
  // order is created in parallel; the hook routes at ~82% burn or holds the
  // after panel until the order lands. Failure reverses the burn.
  const buyBtnRef = useRef<HTMLButtonElement>(null);
  const burn = useBurnCheckout();

  const handleBuy = async () => {
    if (buyState !== 'idle') return;
    setBuyState('busy');
    setToast(null);
    const ok = await burn.startCheckout({
      productId,
      editionName: activeEdition.name,
      licenseLabel: activeLicense.label,
    });
    if (ok) {
      setBuyState('done');
      return;
    }
    setBuyState('idle');
    showToast(BURN_ERROR_MESSAGE, 'error');
  };

  const ctaLabel =
    buyState === 'busy'
      ? 'Creating order…'
      : buyState === 'done'
        ? 'Opening payment…'
        : `Buy now · ${formatInr(price)}`;

  /* ---------- render ---------- */
  return (
    <>
      <section
        ref={rootRef}
        aria-label={`${title} — interactive edition preview`}
        className={cn('dph-root', className)}
        onPointerMove={onRootPointerMove}
        onPointerLeave={onRootPointerLeave}
      >
        <BurnCheckoutTransition
          burned={burn.burned}
          originRef={buyBtnRef}
          glow={editionTheme(activeEdition).glow}
          onProgress={burn.onProgress}
        >
        {/* stacked edition washes that crossfade */}
        <div className="dph-bg-layer" aria-hidden="true">
          {safeEditions.map((e, i) => {
            const th = editionTheme(e);
            return (
              <div
                key={`${e.name}-${i}`}
                className="dph-bg"
                data-on={shownEditionIndex === i ? 'true' : 'false'}
                style={{ '--glow': th.glow, '--tint': th.tint } as CSSProperties}
              />
            );
          })}
        </div>

        <div className="dph-body">
          {/* ── LEFT: info + chapters ─────────────────────────────── */}
          <div className="dph-info">
            <p className="dph-eyebrow">{eyebrow}</p>
            <h1 className="dph-title">{title}</h1>
            {description ? <p className="dph-desc">{description}</p> : null}

            {chapters.length > 0 ? (
              <div className="dph-thumbs" role="group" aria-label="Chapter previews">
                {chapters.slice(0, 3).map((chapter, i) => (
                  <button
                    key={`${chapter.number}-${chapter.title}`}
                    type="button"
                    className="dph-thumb"
                    onClick={() => openGallery(i)}
                    aria-label={`Open preview: Chapter ${chapter.number} ${chapter.title}`}
                  >
                    <span className="dph-thumb-num">Ch. {chapter.number}</span>
                    <span className="dph-thumb-title">{chapter.title}</span>
                  </button>
                ))}
                {chapters.length > 3 ? (
                  <button
                    type="button"
                    className="dph-thumb dph-thumb-more"
                    onClick={() => openGallery(0)}
                    aria-label={`View all ${chapters.length} chapters`}
                  >
                    <span className="dph-thumb-num">Pages</span>
                    <span className="dph-thumb-count">+{chapters.length - 3}</span>
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>

          {/* ── CENTER: giant word + floating ebook ───────────────── */}
          <div
            className="dph-stage"
            ref={stageRef}
            onPointerMove={onStagePointerMove}
            onPointerLeave={onStagePointerLeave}
            onPointerDown={onStagePointerDown}
            onClick={onStageClick}
          >
            <div
              className="dph-word"
              aria-hidden="true"
              data-long={shownEdition.name.length >= 8 ? 'true' : 'false'}
              style={
                {
                  '--glow': shownTheme.glow,
                  '--word-opacity': shownTheme.wordOpacity,
                } as CSSProperties
              }
            >
              <span className="dph-word-inner" ref={wordRef}>
                {shownEdition.name}
              </span>
            </div>

            <div className="dph-book-area">
              <div className="dph-book-stack">
                <div className="dph-floor-shadow" ref={shadowRef} aria-hidden="true" />

                <div className="dph-reflection" ref={reflRef} aria-hidden="true">
                  <div className="dph-reflection-flip">
                    <Book3D
                      edition={shownEdition}
                      theme={shownTheme}
                      title={title}
                      subtitle={subtitle}
                      format={format}
                      index={shownEditionIndex}
                    />
                  </div>
                </div>

                <div className="dph-swap" ref={swapRef}>
                  <div className="dph-tilt" ref={tiltRef}>
                    <div className="dph-float" ref={floatRef}>
                      <Book3D
                        edition={shownEdition}
                        theme={shownTheme}
                        title={title}
                        subtitle={subtitle}
                        format={format}
                        index={shownEditionIndex}
                        coverRef={coverRef}
                        sheenRef={sheenRef}
                      />
                    </div>
                  </div>
                </div>

                <div className="dph-loupe" ref={loupeRef} aria-hidden="true">
                  <div className="dph-loupe-inner" ref={loupeInnerRef} />
                  <span className="dph-loupe-ring" />
                </div>
              </div>
            </div>

            <p className={cn('dph-hint', interacted && 'is-hidden')} aria-hidden="true">
              Hold to inspect · {shownEdition.name}
            </p>
          </div>

          {/* ── RIGHT: license, reviews, price, editions, buy ────── */}
          <div className="dph-buy">
            <p className="dph-label">License</p>
            <div className="dph-tiers" role="radiogroup" aria-label="License tier">
              {safeLicenses.map((lic, i) => {
                const isActive = i === licenseIndex;
                const unavailable = !!shownEdition.unavailableTiers?.includes(lic.label);
                return (
                  <button
                    key={lic.label}
                    type="button"
                    role="radio"
                    aria-checked={isActive}
                    disabled={unavailable}
                    onClick={() => setLicenseIndex(i)}
                    className={cn('dph-tier', isActive && 'is-active')}
                  >
                    <span className="dph-tier-label">{lic.label}</span>
                    <span className="dph-tier-price">{formatInr(lic.price)}</span>
                  </button>
                );
              })}
            </div>

            <p className="dph-delivery">
              <span className="dph-dot" aria-hidden="true" />
              Instant delivery · Lifetime access
            </p>

            <p className="dph-reviews">
              <Stars rating={activeRating} />
              <span className="dph-reviews-count">({activeReviews})</span>
            </p>

            <div className="dph-price-row">
              <span className="dph-label">Price</span>
              <span className="dph-price" ref={priceRef} aria-live="polite">
                {formatInr(price)}
              </span>
            </div>

            <div className="dph-edition-row">
              <span className="dph-label">Edition</span>
              <div className="dph-swatches" role="radiogroup" aria-label="Edition colour">
                {safeEditions.map((e, i) => {
                  const th = editionTheme(e);
                  const isActive = i === editionIndex;
                  return (
                    <button
                      key={`${e.name}-${i}`}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      aria-label={`${e.name} edition`}
                      title={e.name}
                      onClick={() => selectEdition(i)}
                      className={cn('dph-swatch', isActive && 'is-active')}
                      style={{ '--sw': th.swatch } as CSSProperties}
                    />
                  );
                })}
              </div>
            </div>

            <div className="dph-cta-row">
              <button
                ref={buyBtnRef}
                type="button"
                onClick={handleBuy}
                disabled={buyState !== 'idle'}
                aria-busy={buyState === 'busy'}
                aria-label={`Buy ${title}, ${activeEdition.name} edition, ${activeLicense.label} license for ${formatInr(price)}`}
                className="dph-cta"
              >
                {buyState === 'busy' ? (
                  <Spinner className="h-4 w-4" />
                ) : buyState === 'done' ? (
                  <Check className="h-4 w-4" aria-hidden="true" />
                ) : null}
                <span>{ctaLabel}</span>
              </button>
              <button
                type="button"
                onClick={onHeart}
                aria-pressed={liked}
                aria-label={liked ? 'Saved to wishlist' : 'Save to wishlist'}
                className="dph-heart"
              >
                <Heart
                  className="h-4 w-4"
                  aria-hidden="true"
                  fill={liked ? 'currentColor' : 'none'}
                />
                <span
                  ref={heartBurstRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                />
              </button>
            </div>
          </div>
        </div>
        </BurnCheckoutTransition>

        {toast ? (
          <div
            key={toast.id}
            role="status"
            aria-live="polite"
            className="dp-toast fixed bottom-6 left-1/2 z-[110]"
          >
            <span
              className={cn(
                'block h-1.5 w-1.5 shrink-0 rounded-full',
                toast.tone === 'error' ? 'bg-[#e8a08c]' : 'bg-[var(--primary)]',
              )}
              aria-hidden="true"
            />
            <span>{toast.message}</span>
          </div>
        ) : null}
      </section>

      <GalleryModal
        open={galleryOpen}
        focusIndex={galleryFocus}
        title={title}
        chapters={chapters}
        zoom={galleryZoom}
        onToggleZoom={() => setGalleryZoom((z) => !z)}
        onStep={stepGallery}
        onClose={closeGallery}
      />
    </>
  );
}

export default DigitalProductHero;
