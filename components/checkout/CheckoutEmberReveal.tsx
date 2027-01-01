'use client';

import { useEffect, useState, type CSSProperties } from 'react';

import { useReducedMotion } from '@/hooks/useReducedMotion';

/** Ember sparks thrown up from the hole edge while the checkout screen opens. */
const SPARKS: Array<{ x: number; y: number; delay: number }> = [
  { x: -58, y: -64, delay: 40 },
  { x: -32, y: -86, delay: 0 },
  { x: -12, y: -58, delay: 90 },
  { x: 8, y: -92, delay: 30 },
  { x: 26, y: -70, delay: 120 },
  { x: 44, y: -82, delay: 60 },
  { x: 62, y: -56, delay: 10 },
  { x: -44, y: -48, delay: 150 },
  { x: 18, y: -50, delay: 170 },
  { x: 52, y: -46, delay: 100 },
];

/**
 * Incoming reveal for /checkout/[orderId]: a fixed dark sheet whose centre
 * opens into a transparent hole (with a hot ember rim and drifting sparks),
 * then unmounts. The burn on the product page lands here, so there is no
 * hard cut to black. Reduced motion: a 200ms 0.45 → 0 veil, no sparks.
 */
export function CheckoutEmberReveal() {
  const reduced = useReducedMotion();
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setGone(true), reduced ? 260 : 680);
    return () => window.clearTimeout(t);
  }, [reduced]);

  if (gone) return null;

  if (reduced) {
    return <div aria-hidden="true" className="cer-root cer-fade" />;
  }

  return (
    <div aria-hidden="true" className="cer-root">
      <div className="cer-sheet" />
      <div className="cer-rim" />
      {SPARKS.map((s, i) => (
        <span
          key={i}
          className="cer-spark"
          style={
            {
              '--cer-x': `${s.x}px`,
              '--cer-y': `${s.y}px`,
              '--cer-d': `${s.delay}ms`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
