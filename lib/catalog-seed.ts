import seed from './catalog.seed.json';
import type {
  Product,
  ProductChapter,
  ProductDetail,
  ProductEdition,
  ProductLicense,
} from './types';

interface SeedProduct {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  format: string;
  coverImage: string;
  coverBg: string;
  coverInk: string;
  pagesCount: number;
  priceInr: number;
  isActive: boolean;
  sortOrder: number;
  badge: string;
  features: string[];
  filePath: string;
  editions: Array<Omit<ProductEdition, 'sortOrder'> & { sortOrder: number }>;
  licenses: Array<Omit<ProductLicense, 'sortOrder'> & { sortOrder: number }>;
  chapters: Array<Omit<ProductChapter, 'sortOrder'> & { sortOrder: number }>;
}

const SEED = (seed as { products: SeedProduct[] }).products;

function bySort<T extends { sortOrder: number }>(list: T[]): T[] {
  return [...list].sort((a, b) => a.sortOrder - b.sortOrder);
}

function toProduct(row: SeedProduct): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    subtitle: row.subtitle,
    description: row.description,
    format: row.format,
    coverImage: row.coverImage,
    coverBg: row.coverBg,
    coverInk: row.coverInk,
    pagesCount: row.pagesCount,
    priceInr: row.priceInr,
    isActive: row.isActive,
    sortOrder: row.sortOrder,
    badge: row.badge || undefined,
    features: row.features,
  };
}

export function seedProductList(): Product[] {
  return bySort(SEED.map(toProduct)).filter((p) => p.isActive);
}

export function seedProductDetail(slug: string): ProductDetail | null {
  const row = SEED.find((p) => p.slug === slug && p.isActive);
  return row ? toDetail(row) : null;
}

export function seedProductDetailById(id: string): ProductDetail | null {
  const row = SEED.find((p) => p.id === id && p.isActive);
  return row ? toDetail(row) : null;
}

function toDetail(row: SeedProduct): ProductDetail {
  return {
    ...toProduct(row),
    editions: bySort(row.editions).filter((e) => !e.coverSrc || true),
    licenses: bySort(row.licenses),
    chapters: bySort(row.chapters),
  };
}

/** Private storage path for the deliverable, e.g. products/ship-faster-ebook.pdf */
export function seedFilePath(productId: string): string | null {
  return SEED.find((p) => p.id === productId)?.filePath ?? null;
}
