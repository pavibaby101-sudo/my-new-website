'use client';

import {
  DigitalProductHero,
  type EditionVariant,
  type LicenseTier,
} from '@/components/ui/digital-product-hero';
import type { ProductDetail } from '@/lib/types';

function mapEdition(e: {
  name: string;
  swatch: string;
  tint?: string;
  glow?: string;
  coverBg?: string;
  coverInk?: string;
  coverTagline?: string;
  coverSrc?: string;
  unavailableTiers?: string[];
}): EditionVariant {
  return {
    name: e.name,
    swatch: e.swatch,
    tint: e.tint,
    glow: e.glow,
    src: e.coverSrc,
    coverBg: e.coverBg,
    coverInk: e.coverInk,
    coverTagline: e.coverTagline,
    unavailableTiers: e.unavailableTiers,
  };
}

/**
 * Client island for the product page: maps the InsForge product into the hero's
 * plain props. The hero owns the click-to-burn checkout flow (order creation,
 * WebGL burn, route change), so no order call lives here.
 */
export function ProductBuyStage({ product }: { product: ProductDetail }) {
  const editions = product.editions.map((e) =>
    mapEdition({
      name: e.name,
      swatch: e.swatch,
      tint: e.tint,
      coverBg: e.coverBg ?? product.coverBg,
      coverInk: e.coverInk ?? product.coverInk,
      coverTagline: e.coverTagline,
      coverSrc: e.coverSrc,
      unavailableTiers: e.unavailableTiers,
    }),
  );

  const licenses: LicenseTier[] = product.licenses.map((l) => ({
    label: l.label,
    subtitle: l.subtitle,
    price: l.priceInr,
    rating: l.rating,
    reviews: l.reviews,
    instantDelivery: true,
  }));

  // A product kept in InsForge without license rows still sells at its base
  // price as a single Personal tier.
  if (licenses.length === 0) {
    licenses.push({
      label: 'Personal',
      subtitle: 'Single reader',
      price: product.priceInr,
      rating: 4.9,
      reviews: 0,
      instantDelivery: true,
    });
  }

  return (
    <DigitalProductHero
      productId={product.id}
      productSlug={product.slug}
      title={product.name}
      subtitle={product.subtitle}
      format={product.format}
      description={product.description}
      editions={editions.length > 0 ? editions : [{ name: product.name, swatch: product.coverBg, coverBg: product.coverBg, coverInk: product.coverInk }]}
      licenses={licenses}
      chapters={product.chapters.map((c) => ({
        number: c.number,
        title: c.title,
        excerpt: c.excerpt,
      }))}
      reviews={licenses[0]?.reviews}
      rating={licenses[0]?.rating}
    />
  );
}
