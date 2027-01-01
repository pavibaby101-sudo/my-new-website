/**
 * Static film grain over the whole page. One tiny inline SVG, no animation,
 * pointer-events off, tiled edge to edge so it never reads as a panel.
 * The hero carries its own `.noise-overlay` at 0.55, so this layer stays at
 * 0.03 — above that the two grains stack and grey out the video.
 */
export function GrainOverlay() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[var(--z-overlay)] opacity-[0.03] mix-blend-soft-light"
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E\")",
        backgroundRepeat: 'repeat',
      }}
    />
  );
}
