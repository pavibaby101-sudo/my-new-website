'use client';

import { useEffect, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';

import { BurnConfirm } from '@/components/ui/burn-confirm';

/** Ember ramp: deep ember → flame → amber → hot core. Matches the Cinder palette. */
export const BURN_COLORS: [string, string, string, string] = [
  '#4a180c',
  '#e04f24',
  '#ff9e3d',
  '#fff7ed',
];

export interface BurnCheckoutTransitionProps {
  /** Controlled burn state from useBurnCheckout. */
  burned: boolean;
  /** The clicked Buy button — its centre is the fire origin. */
  originRef: RefObject<HTMLElement | null>;
  /** Current edition glow (Cobalt blue / Cloud bronze / Onyx emerald) for the cool halo. */
  glow?: string;
  /** Burn progress 0..1 for useBurnCheckout().onProgress. */
  onProgress?: (progress: number) => void;
  /** Page background under the burn. Defaults to the product stage base #07080a. */
  background?: string;
  /** Background of the burned-away state. Defaults to the checkout base #050505. */
  afterBackground?: string;
  /** The product page DOM that burns away. Ignored in overlay mode. */
  children?: ReactNode;
  /**
   * Render as a fixed full-viewport layer instead of wrapping the page:
   * used by card / sticky Buy buttons that burn the whole screen from the
   * clicked button. The layer ignores pointer events until the after panel
   * takes over.
   */
  overlay?: boolean;
}

/**
 * Wraps the product stage in BurnConfirm: click BUY NOW and a WebGL fire eats
 * the page from the button outward, revealing the dark "Opening secure
 * checkout…" panel while the order request finishes.
 */
export function BurnCheckoutTransition({
  burned,
  originRef,
  glow = '#4F8BFF',
  onProgress,
  background = '#07080a',
  afterBackground = '#050505',
  children,
  overlay = false,
}: BurnCheckoutTransitionProps) {
  const afterPanel = (
    <div className="dph-burn-after">
      <span className="dph-burn-spinner" aria-hidden="true" />
      <p className="dph-burn-after-text">Opening secure checkout…</p>
    </div>
  );
  // Overlay mode portals to <body>: cards sit inside framer-motion transforms,
  // which would otherwise become the containing block for a fixed layer and
  // crush it into the card box.
  const [portalReady, setPortalReady] = useState(false);
  useEffect(() => {
    if (overlay) setPortalReady(true);
  }, [overlay]);

  const rootStyle = overlay
    ? ({
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        minHeight: 0,
        zIndex: 45,
        pointerEvents: 'none',
        overflow: 'hidden',
        background: 'transparent',
      } as CSSProperties)
    : ({ position: 'relative', height: 'auto', minHeight: 0, overflow: 'visible', background } as CSSProperties);
  const burnEl = (
    <BurnConfirm
      className={overlay ? 'dph-burn dph-burn-overlay' : 'dph-burn'}
      style={rootStyle}
      hideButton
      originRef={originRef}
      burned={burned}
      burnMs={1100}
      restoreMs={650}
      holdMs={60}
      colors={BURN_COLORS}
      glow={glow}
      background={background}
      afterBackground={afterBackground}
      onProgress={onProgress}
      after={afterPanel}
    >
      {overlay ? <></> : children}
    </BurnConfirm>
  );

  if (overlay) {
    return portalReady ? createPortal(burnEl, document.body) : null;
  }
  return burnEl;
}
