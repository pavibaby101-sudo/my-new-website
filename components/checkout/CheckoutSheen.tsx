'use client';

import { useEffect } from 'react';

/**
 * Pointer-reactive specular sheen for every `.liquid-glass` surface on the
 * checkout page. One rAF-throttled pointermove listener on the page root
 * writes --mx / --my (px, relative to the card) on the glass card under the
 * cursor; the vars clear when the pointer leaves that card or the page.
 * Disabled under prefers-reduced-motion.
 */
export function CheckoutSheen() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('.checkout-page');
    if (!root) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    let last: HTMLElement | null = null;
    let event: PointerEvent | null = null;

    const clear = (el: HTMLElement | null) => {
      if (!el) return;
      el.style.removeProperty('--mx');
      el.style.removeProperty('--my');
    };

    const apply = () => {
      raf = 0;
      const ev = event;
      if (!ev) return;
      const target =
        ev.target instanceof Element ? ev.target.closest<HTMLElement>('.liquid-glass') : null;
      if (target !== last) {
        clear(last);
        last = target;
      }
      if (!target) return;
      const r = target.getBoundingClientRect();
      target.style.setProperty('--mx', `${Math.round(ev.clientX - r.left)}px`);
      target.style.setProperty('--my', `${Math.round(ev.clientY - r.top)}px`);
    };

    const onMove = (ev: PointerEvent) => {
      event = ev;
      if (!raf) raf = window.requestAnimationFrame(apply);
    };

    const onLeave = () => {
      event = null;
      clear(last);
      last = null;
    };

    root.addEventListener('pointermove', onMove, { passive: true });
    root.addEventListener('pointerleave', onLeave, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerleave', onLeave);
      clear(last);
    };
  }, []);

  return null;
}
