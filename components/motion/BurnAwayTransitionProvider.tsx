"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { BurnAwayTransition, type BurnAwayHandle } from "@/components/ui/burn-away-transition";

export interface BurnOrigin {
  x: number;
  y: number;
}

interface BurnAwayTransitionContextValue {
  runBurnToProducts: (origin?: { x: number; y: number }) => void;
}

const BurnAwayTransitionContext = createContext<BurnAwayTransitionContextValue | null>(null);

export function useBurnAwayTransition(): BurnAwayTransitionContextValue {
  const ctx = useContext(BurnAwayTransitionContext);
  if (!ctx) throw new Error("useBurnAwayTransition must be used within BurnAwayTransitionProvider");
  return ctx;
}

/**
 * Hosts the single persistent burn-away canvas for the whole app. It lives in
 * the root layout, outside PageTransition (which remounts per pathname), so the
 * canvas never unmounts mid-transition.
 */
export function BurnAwayTransitionProvider({ children }: { children: ReactNode }) {
  const burnRef = useRef<BurnAwayHandle>(null);

  const runBurnToProducts = useCallback((origin?: { x: number; y: number }) => {
    const el = document.getElementById("products");
    if (!el) {
      window.location.hash = "#products";
      return;
    }
    const handle = burnRef.current;
    if (!handle) {
      window.location.hash = "#products";
      return;
    }
    void handle.run(async () => {
      window.history.replaceState(null, "", "#products");
      // globals.css sets `html { scroll-behavior: smooth }`; pin this jump to
      // instant so #products is in place before the burn clears.
      const root = document.documentElement;
      const prev = root.style.scrollBehavior;
      root.style.scrollBehavior = "auto";
      el.scrollIntoView({ behavior: "auto", block: "start" });
      root.style.scrollBehavior = prev;
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() =>
          requestAnimationFrame(() => setTimeout(resolve, 140)),
        ),
      );
    }, origin);
  }, []);

  const value = useMemo(() => ({ runBurnToProducts }), [runBurnToProducts]);

  return (
    <BurnAwayTransitionContext.Provider value={value}>
      {children}
      <BurnAwayTransition ref={burnRef} />
    </BurnAwayTransitionContext.Provider>
  );
}
