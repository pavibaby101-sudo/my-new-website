import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight, ChevronRight } from 'lucide-react';

import { getProductDetail, getProducts } from '@/lib/products';
import { formatInr, priceAmount } from '@/lib/format';
import { SITE_NAME, SITE_URL } from '@/lib/site';
import { ProductBuyStage } from '@/components/products/ProductBuyStage';
import { ProductCover } from '@/components/products/ProductCover';
import { ProductFeatures } from '@/components/products/ProductFeatures';
import { ProductPrice } from '@/components/products/ProductPrice';
import { Badge } from '@/components/ui/Badge';

export const dynamicParams = true;
export const revalidate = 60;

interface Params {
  params: { slug: string };
}

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const product = await getProductDetail(params.slug);
  if (!product) return {};

  const price = product.licenses[0]?.priceInr ?? product.priceInr;

  return {
    title: `${product.name} — ${SITE_NAME}`,
    description: product.description,
    alternates: { canonical: `${SITE_URL}/product/${product.slug}` },
    openGraph: {
      type: 'website',
      url: `${SITE_URL}/product/${product.slug}`,
      title: product.name,
      description: product.description,
      siteName: SITE_NAME,
      images: product.coverImage ? [product.coverImage] : ['/og-image.jpg'],
    },
    twitter: {
      card: 'summary_large_image',
      title: product.name,
      description: product.description,
      images: product.coverImage ? [product.coverImage] : ['/og-image.jpg'],
    },
    other: { 'product:price:amount': priceAmount(price), 'product:price:currency': 'INR' },
  };
}

const META_LABEL =
  'font-mono text-[10.5px] uppercase tracking-[0.16em] text-[var(--text-muted)]';

export default async function ProductPage({ params }: Params) {
  const product = await getProductDetail(params.slug);
  if (!product) notFound();

  const all = await getProducts();
  const related = all.filter((p) => p.slug !== product.slug).slice(0, 3);
  const price = product.licenses[0]?.priceInr ?? product.priceInr;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    sku: product.id,
    brand: { '@type': 'Brand', name: SITE_NAME },
    image: product.coverImage || `${SITE_URL}/og-image.jpg`,
    offers: {
      '@type': 'Offer',
      url: `${SITE_URL}/product/${product.slug}`,
      priceCurrency: 'INR',
      price: priceAmount(price),
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
    },
    aggregateRating:
      product.licenses[0]?.reviews && product.licenses[0].reviews > 0
        ? {
            '@type': 'AggregateRating',
            ratingValue: product.licenses[0].rating ?? 4.9,
            reviewCount: product.licenses[0].reviews,
          }
        : undefined,
  };

  return (
    <article className="relative pb-24 md:pb-32">
      {/* Edition-washed stage: full-bleed, 3 columns (info · book · buy) */}
      <ProductBuyStage product={product} />

      <div className="container-x">
        {/* breadcrumb */}
        <nav aria-label="Breadcrumb" className="pb-8 pt-6">
          <ol className="flex flex-wrap items-center gap-2 text-small text-[var(--text-muted)]">
            <li>
              <Link href="/" className="transition-colors hover:text-[var(--text)]">
                Cinder*
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3.5 w-3.5 text-[var(--text-subtle)]" />
            </li>
            <li>
              <Link href="/#products" className="transition-colors hover:text-[var(--text)]">
                Shelf
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3.5 w-3.5 text-[var(--text-subtle)]" />
            </li>
            <li className="text-[var(--text-secondary)]" aria-current="page">
              {product.name}
            </li>
          </ol>
        </nav>
      </div>

      {/* What's inside */}
      <section aria-labelledby="inside-heading" className="relative border-t border-[var(--border)] pt-16">
        <div className="container-x grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className={META_LABEL}>What you get</p>
            <h2
              id="inside-heading"
              className="mt-3 text-h2 font-medium tracking-[-0.035em] text-[var(--text)]"
            >
              Inside the download.
            </h2>
            <p className="mt-4 max-w-[44ch] text-[15px] leading-[1.6] text-[var(--text-secondary)]">
              {product.format}. One-time payment in INR through Razorpay. Instant delivery after
              payment confirmation — re-download any time from your order link.
            </p>
            <div className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <ProductPrice priceInr={price} className="text-[30px]" />
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                incl. GST · {product.licenses[0]?.label ?? 'Personal'} licence
              </span>
            </div>
          </div>
          <div className="md:col-span-7">
            <ProductFeatures features={product.features} />
          </div>
        </div>
      </section>

      {/* Chapters */}
      {product.chapters.length > 0 ? (
        <section aria-labelledby="chapters-heading" className="relative mt-16 border-t border-[var(--border)] pt-16 md:mt-20">
          <div className="container-x">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className={META_LABEL}>Table of contents</p>
                <h2
                  id="chapters-heading"
                  className="mt-3 text-h2 font-medium tracking-[-0.035em] text-[var(--text)]"
                >
                  {product.chapters.length} chapters.
                </h2>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                {product.pagesCount > 0 ? `${product.pagesCount.toLocaleString('en-IN')} units` : 'Digital'}
              </span>
            </div>

            <ol className="mt-10 grid gap-x-8 gap-y-0 md:grid-cols-2">
              {product.chapters.map((chapter) => (
                <li
                  key={chapter.id}
                  className="flex items-baseline gap-4 border-b border-[var(--border)] py-5"
                >
                  <span className="w-8 shrink-0 font-mono text-[10.5px] tabular-nums tracking-[0.12em] text-[var(--text-muted)]">
                    {chapter.number}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-[17px] font-medium leading-snug tracking-[-0.015em] text-[var(--text)]">
                      {chapter.title}
                    </h3>
                    {chapter.excerpt ? (
                      <p className="mt-1 max-w-[52ch] text-[13px] leading-[1.55] text-[var(--text-secondary)]">
                        {chapter.excerpt}
                      </p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {/* Related */}
      {related.length > 0 ? (
        <section aria-labelledby="related-heading" className="relative mt-20 border-t border-[var(--border)] pt-16 md:mt-24">
          <div className="container-x">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className={META_LABEL}>The shelf</p>
                <h2
                  id="related-heading"
                  className="mt-3 text-h2 font-medium tracking-[-0.035em] text-[var(--text)]"
                >
                  Also on the shelf.
                </h2>
              </div>
              <Link
                href="/#products"
                className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--text-muted)] transition-colors hover:text-[var(--text)]"
              >
                All products
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <li key={item.id} className="group">
                  <Link
                    href={`/product/${item.slug}`}
                    className="flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] transition-colors duration-300 hover:border-[var(--border-accent)]"
                  >
                    <div className="relative aspect-[3/2] border-b border-[var(--border)] bg-[#080808]">
                      <ProductCover product={item} className="absolute inset-0" />
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center gap-2">
                        {item.badge ? <Badge tone="accent">{item.badge}</Badge> : null}
                        <span className="ml-auto font-mono text-[10px] tabular-nums tracking-[0.12em] text-[var(--text-muted)]">
                          {String(item.sortOrder).padStart(2, '0')}
                        </span>
                      </div>
                      <h3 className="mt-3 text-[20px] font-medium leading-[1.12] tracking-[-0.02em] text-[var(--text)]">
                        {item.name}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-[12.5px] leading-relaxed text-[var(--text-secondary)]">
                        {item.description}
                      </p>
                      <div className="mt-auto flex items-center justify-between pt-5">
                        <ProductPrice priceInr={item.priceInr} />
                        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)] transition-colors group-hover:text-[var(--text)]">
                          View &amp; buy →
                        </span>
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <JsonLd data={jsonLd} />
    </article>
  );
}

/** Tiny server-side JSON-LD emitter. */
function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
