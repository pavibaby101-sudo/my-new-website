'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { InkTransition, type InkTransitionHandle } from '@/components/ui/ink-transition';

export interface InkOrigin {
  x: number;
  y: number;
}

interface InkTransitionContextValue {
  runInkNavigate: (href: string, origin?: InkOrigin) => void;
}

const InkTransitionContext = createContext<InkTransitionContextValue | null>(null);

export function useInkTransition(): InkTransitionContextValue {
  const ctx = useContext(InkTransitionContext);
  if (!ctx) throw new Error('useInkTransition must be used within InkTransitionProvider');
  return ctx;
}

/** Upper bound on waiting for the router's pathname to catch up with the push. */
const PATH_FALLBACK_MS = 1000;

interface PendingPath {
  href: string;
  resolve: () => void;
  timer: number;
}

/**
 * Hosts the single persistent ink canvas for the whole app. It lives in the
 * root layout (outside PageTransition, which remounts per pathname), so the
 * canvas never unmounts mid-navigation.
 */
export function InkTransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const inkRef = useRef<InkTransitionHandle>(null);
  const pendingRef = useRef<PendingPath | null>(null);

  // Resolve the in-flight waitForPathChange the moment the new pathname lands.
  useEffect(() => {
    const pending = pendingRef.current;
    if (pending && pathname === pending.href) {
      pendingRef.current = null;
      window.clearTimeout(pending.timer);
      pending.resolve();
    }
  }, [pathname]);

  const waitForPathChange = useCallback((href: string) => {
    return new Promise<void>((resolve) => {
      const prev = pendingRef.current;
      if (prev) {
        window.clearTimeout(prev.timer);
        prev.resolve();
      }
      const entry: PendingPath = { href, resolve, timer: 0 };
      entry.timer = window.setTimeout(() => {
        if (pendingRef.current === entry) pendingRef.current = null;
        resolve();
      }, PATH_FALLBACK_MS);
      pendingRef.current = entry;
    });
  }, []);

  const runInkNavigate = useCallback(
    (href: string, origin?: InkOrigin) => {
      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (reduced || !inkRef.current) {
        router.push(href);
        return;
      }

      void inkRef.current.run(async () => {
        const pathChanged = waitForPathChange(href);
        router.push(href);
        await pathChanged;
        await new Promise<void>((resolve) => {
          requestAnimationFrame(() =>
            requestAnimationFrame(() => {
              setTimeout(resolve, 120);
            }),
          );
        });
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }, origin);
    },
    [router, waitForPathChange],
  );

  const value = useMemo(() => ({ runInkNavigate }), [runInkNavigate]);

  return (
    <InkTransitionContext.Provider value={value}>
      {children}
      <InkTransition ref={inkRef} color="#050505" duration={750} ragged={0.65} />
    </InkTransitionContext.Provider>
  );
}
