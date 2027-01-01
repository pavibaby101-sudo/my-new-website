import Link from 'next/link';
import { getProducts } from '@/lib/products';

const HEAD = 'font-mono text-[10.5px] uppercase tracking-[0.16em] text-[var(--text-muted)]';
const LINK =
  'text-small text-[var(--text-secondary)] transition-colors duration-300 hover:text-[var(--text)]';

const SITE_LINKS = [
  { href: '/#products', label: 'Products' },
  { href: '/#how', label: 'How it works' },
  { href: '/#faq', label: 'FAQ' },
];

export async function Footer() {
  const products = await getProducts();
  const year = new Date().getFullYear();

  return (
    <footer className="relative border-t border-[var(--border)]">
      <div className="container-x">
        <div className="grid gap-12 pb-14 pt-16 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link
              href="/"
              className="inline-flex items-baseline text-[26px] font-medium leading-none tracking-[-0.035em] text-[var(--text)] transition-colors duration-300 hover:text-[var(--accent-bright)]"
            >
              Cinder<span className="text-[var(--primary)]">*</span>
            </Link>
            <p className="mt-5 max-w-[36ch] text-body text-[var(--text-secondary)]">
              Digital products for people who make things. Instant digital delivery, lifetime
              updates, Razorpay UPI/Cards checkout.
            </p>
          </div>

          <nav aria-label="Products" className="md:col-span-3">
            <p className={HEAD}>Products</p>
            <ul className="mt-5 space-y-3">
              {products.slice(0, 4).map((product) => (
                <li key={product.id}>
                  <Link href={`/product/${product.slug}`} className={LINK}>
                    {product.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Site" className="md:col-span-2">
            <p className={HEAD}>Site</p>
            <ul className="mt-5 space-y-3">
              {SITE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={LINK}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Elsewhere" className="md:col-span-2">
            <p className={HEAD}>Elsewhere</p>
            <ul className="mt-5 space-y-3">
              <li>
                <a href="mailto:hello@cinder.example" className={LINK}>
                  Email us
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div className="flex flex-col gap-3 border-t border-[var(--border)] py-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-[var(--text-muted)]">
            © {year} Cinder. All rights reserved.
          </p>
          <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
            HELLO@CINDER.EXAMPLE · {year}
          </p>
        </div>
      </div>
    </footer>
  );
}
