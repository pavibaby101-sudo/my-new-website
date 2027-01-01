export const EASE = {
  outExpo: [0.22, 1, 0.36, 1] as const,
  inOut: [0.65, 0, 0.35, 1] as const,
  spring: { type: 'spring', stiffness: 300, damping: 30 } as const,
};

export const DURATION = {
  micro: 0.15,
  fast: 0.25,
  standard: 0.4,
  reveal: 0.7,
  hero: 1.5,
};

/** Viewport config shared by every scroll-triggered reveal. */
export const IN_VIEW = { once: true, margin: '-100px' } as const;
