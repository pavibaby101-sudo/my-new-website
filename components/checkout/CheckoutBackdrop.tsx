/**
 * Ambient fluid backdrop for /checkout/[orderId]: deep obsidian with three
 * slow-drifting caustic blobs (cobalt sapphire, amber/pearl bone, deep
 * emerald), a faint optical grid and SVG film grain. The glass cards sit on
 * z-10 above this and blur it through backdrop-filter.
 */
export function CheckoutBackdrop() {
  return (
    <div aria-hidden="true" className="co-backdrop">
      <div className="checkout-glow co-topwash" />
      <div className="co-blob co-blob--cobalt" />
      <div className="co-blob co-blob--amber" />
      <div className="co-blob co-blob--emerald" />
      <div className="co-grid" />
      <div className="co-grain" />
    </div>
  );
}
