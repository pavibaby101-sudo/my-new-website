'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

/**
 * Route-enter transition. A keyed remount restarts a plain CSS keyframe
 * (`.page-enter` in globals.css) on every pathname change.
 *
 * This used to be Framer Motion's <AnimatePresence mode="wait">, which could
 * strand a fresh route at the exit variant (opacity 0) when a client-side
 * navigation landed while the previous page's exit was still settling - the
 * checkout page showed its content but stayed invisible. CSS animation with
 * `both` fill, plus a reduced-motion off switch, cannot get stuck that way.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <div key={pathname} className="page-enter">
      {children}
    </div>
  );
}
