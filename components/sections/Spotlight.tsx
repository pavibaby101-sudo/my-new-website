import { getProducts } from '@/lib/products';
import { Reveal } from '@/components/motion/Reveal';
import { SpotlightStage } from './SpotlightStage';

export async function Spotlight() {
  const products = await getProducts();
  const count = String(products.length).padStart(2, '0');

  return (
    <section
      id="spotlight"
      aria-labelledby="spotlight-heading"
      className="relative border-t border-[var(--border)] py-24 md:py-32"
    >
      <div className="container-x">
        <Reveal>
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
                Spotlight
              </p>
              <h2
                id="spotlight-heading"
                className="mt-3 text-h2 font-medium tracking-[-0.035em] text-[var(--text)]"
              >
                Look closer.
              </h2>
              <p className="mt-3 max-w-[52ch] text-[15px] leading-[1.6] text-[var(--text-secondary)]">
                Each product, one at a time — what is inside, what it costs, and where to get it.
              </p>
            </div>
            <span className="hidden pb-1 font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--text-muted)] sm:block">
              {count} PRODUCTS
            </span>
          </div>
        </Reveal>

        <div className="mt-12">
          <SpotlightStage products={products} />
        </div>
      </div>
    </section>
  );
}
