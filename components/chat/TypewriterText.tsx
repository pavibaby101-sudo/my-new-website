'use client';

import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface Props {
  text: string;
  animate: boolean;
  onProgress?: () => void;
  onComplete?: () => void;
}

/** Short replies: one character every ~20ms. Long replies: two characters per ~30ms tick. */
const CHAR_MS = 20;
const CHUNK_MS = 30;
const CHUNK_SIZE = 2;
const CHUNK_THRESHOLD = 160;
/** Long replies use at most this many 30ms ticks (~4.5s), widening the chunk if needed. */
const CHUNK_TARGET_TICKS = 150;

function prefersReducedNow(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Reveals `text` character by character with a blinking caret while typing.
 * Renders plain text only — ChatBubble swaps in the final rich content
 * (with safe link anchors) once onComplete fires.
 */
export function TypewriterText({ text, animate, onProgress, onComplete }: Props) {
  const reduced = useReducedMotion();
  const instant = !animate || reduced || prefersReducedNow();
  const [count, setCount] = useState(() => (instant ? text.length : 0));

  const progressRef = useRef(onProgress);
  const completeRef = useRef(onComplete);
  const completedRef = useRef(false);
  progressRef.current = onProgress;
  completeRef.current = onComplete;

  useEffect(() => {
    const total = text.length;
    const still = !animate || reduced || prefersReducedNow() || total === 0;

    if (still) {
      setCount(total);
      if (!completedRef.current) {
        completedRef.current = true;
        completeRef.current?.();
      }
      return;
    }

    completedRef.current = false;
    const long = total > CHUNK_THRESHOLD;
    const stepMs = long ? CHUNK_MS : CHAR_MS;
    // Two chars per 30ms tick for long replies; very long ones widen the chunk
    // so the whole reveal still lands in a few seconds.
    const stepChars = long ? Math.max(CHUNK_SIZE, Math.ceil(total / CHUNK_TARGET_TICKS)) : 1;

    let raf = 0;
    let start: number | null = null;
    let last = -1;

    const tick = (now: number) => {
      if (start === null) start = now;
      const steps = Math.floor((now - start) / stepMs);
      const next = Math.min(total, (steps + 1) * stepChars);

      if (next !== last) {
        last = next;
        setCount(next);
        progressRef.current?.();
      }

      if (next >= total) {
        if (!completedRef.current) {
          completedRef.current = true;
          completeRef.current?.();
        }
        return;
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [animate, reduced, text]);

  const typing = count < text.length;

  return (
    <>
      {typing && <span className="sr-only">{text}</span>}
      <span aria-hidden={typing ? true : undefined}>
        {text.slice(0, count)}
        {typing && (
          <span className="chat-caret" aria-hidden="true">
            |
          </span>
        )}
      </span>
    </>
  );
}
