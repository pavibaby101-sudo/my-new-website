import { createClient } from '@insforge/sdk';
import type {
  Product,
  ProductChapter,
  ProductDetail,
  ProductEdition,
  ProductLicense,
} from './types';
import {
  seedFilePath,
  seedProductDetail,
  seedProductDetailById,
  seedProductList,
} from './catalog-seed';

/**
 * Catalog access. Reads from InsForge (public anon key, RLS: active rows only)
 * when NEXT_PUBLIC_INSFORGE_URL + NEXT_PUBLIC_INSFORGE_ANON_KEY are set, and
 * falls back to the bundled seed catalog otherwise. Server-side only: client
 * components receive products as props.
 */

export interface InsforgePublicConfig {
  url: string;
  anonKey: string;
}

const PLACEHOLDER = /your-app|placeholder|example\.com|x{6,}|^ik_(anon|service)_x+$/i;

export function insforgePublicConfig(): InsforgePublicConfig | null {
  const url = (process.env.NEXT_PUBLIC_INSFORGE_URL ?? '').trim();
  const anonKey = (process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY ?? '').trim();
  if (!url || !anonKey) return null;
  if (!/^https?:\/\//.test(url)) return null;
  if (PLACEHOLDER.test(url) || PLACEHOLDER.test(anonKey)) return null;
  return { url, anonKey };
}

type PublicClient = ReturnType<typeof createClient>;

const g = globalThis as unknown as {
  __cinderPublicClient?: { key: string; client: PublicClient } | null;
};

function publicClient(cfg: InsforgePublicConfig): PublicClient {
  const key = `${cfg.url}|${cfg.anonKey}`;
  if (g.__cinderPublicClient?.key === key) return g.__cinderPublicClient.client;
  const client = createClient({ baseUrl: cfg.url, anonKey: cfg.anonKey });
  g.__cinderPublicClient = { key, client };
  return client;
}

const PRODUCT_COLUMNS =
  'id, slug, name, subtitle, description, format, cover_image, cover_bg, cover_ink, pages_count, price_inr, is_active, sort_order, badge, features';

const DETAIL_COLUMNS = [
  PRODUCT_COLUMNS,
  'product_editions(id, name, swatch, tint, glow, cover_bg, cover_ink, cover_tagline, cover_src, sort_order, unavailable_tiers)',
  'product_licenses(id, label, subtitle, price_inr, rating, reviews, sort_order)',
  'product_chapters(id, number, title, excerpt, sort_order)',
].join(', ');

interface ProductRow {
  id: string;
  slug: string;
  name: string;
  subtitle: string | null;
  description: string;
  format: string | null;
  cover_image: string | null;
  cover_bg: string | null;
  cover_ink: string | null;
  pages_count: number | null;
  price_inr: number | null;
  is_active: boolean;
  sort_order: number | null;
  badge: string | null;
  features: string[] | null;
}

interface EditionRow {
  id: string;
  name: string;
  swatch: string;
  tint: string | null;
  glow: string | null;
  cover_bg: string | null;
  cover_ink: string | null;
  cover_tagline: string | null;
  cover_src: string | null;
  sort_order: number | null;
  unavailable_tiers: string[] | null;
}

interface LicenseRow {
  id: string;
  label: string;
  subtitle: string | null;
  price_inr: number;
  rating: number | string | null;
  reviews: number | string | null;
  sort_order: number | null;
}

interface ChapterRow {
  id: string;
  number: string;
  title: string;
  excerpt: string | null;
  sort_order: number | null;
}

interface DetailRow extends ProductRow {
  product_editions?: EditionRow[] | null;
  product_licenses?: LicenseRow[] | null;
  product_chapters?: ChapterRow[] | null;
}

function num(value: unknown, fallback = 0): number {
  const n = typeof value === 'string' ? Number(value) : (value as number);
  return Number.isFinite(n) ? n : fallback;
}

function mapProduct(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    subtitle: row.subtitle ?? '',
    description: row.description,
    format: row.format ?? '',
    coverImage: row.cover_image ?? '',
    coverBg: row.cover_bg ?? '#0D0E12',
    coverInk: row.cover_ink ?? '#E1E0CC',
    pagesCount: num(row.pages_count),
    priceInr: num(row.price_inr),
    isActive: !!row.is_active,
    sortOrder: num(row.sort_order),
    badge: row.badge || undefined,
    features: Array.isArray(row.features) ? row.features : [],
  };
}

function mapEdition(row: EditionRow): ProductEdition {
  return {
    id: row.id,
    name: row.name,
    swatch: row.swatch,
    tint: row.tint ?? undefined,
    glow: row.glow ?? undefined,
    coverBg: row.cover_bg ?? undefined,
    coverInk: row.cover_ink ?? undefined,
    coverTagline: row.cover_tagline ?? undefined,
    coverSrc: row.cover_src || undefined,
    sortOrder: num(row.sort_order),
    unavailableTiers: Array.isArray(row.unavailable_tiers)
      ? row.unavailable_tiers.filter(Boolean)
      : undefined,
  };
}

function mapLicense(row: LicenseRow): ProductLicense {
  return {
    id: row.id,
    label: row.label,
    subtitle: row.subtitle ?? undefined,
    priceInr: num(row.price_inr),
    rating: row.rating == null ? undefined : num(row.rating),
    reviews: row.reviews == null ? undefined : num(row.reviews),
    sortOrder: num(row.sort_order),
  };
}

function mapChapter(row: ChapterRow): ProductChapter {
  return {
    id: row.id,
    number: row.number,
    title: row.title,
    excerpt: row.excerpt ?? undefined,
    sortOrder: num(row.sort_order),
  };
}

function mapDetail(row: DetailRow): ProductDetail {
  return {
    ...mapProduct(row),
    editions: (row.product_editions ?? []).map(mapEdition).sort((a, b) => a.sortOrder - b.sortOrder),
    licenses: (row.product_licenses ?? []).map(mapLicense).sort((a, b) => a.sortOrder - b.sortOrder),
    chapters: (row.product_chapters ?? []).map(mapChapter).sort((a, b) => a.sortOrder - b.sortOrder),
  };
}

async function fetchProductsFromInsforge(): Promise<Product[] | null> {
  const cfg = insforgePublicConfig();
  if (!cfg) return null;
  try {
    const { data, error } = await publicClient(cfg)
      .database.from('products')
      .select(PRODUCT_COLUMNS)
      .eq('is_active', true)
      .order('sort_order', { ascending: true });
    if (error || !Array.isArray(data)) return null;
    return (data as unknown as ProductRow[]).map(mapProduct);
  } catch {
    return null;
  }
}

async function fetchDetailFromInsforge(
  column: 'slug' | 'id',
  value: string,
): Promise<ProductDetail | null> {
  const cfg = insforgePublicConfig();
  if (!cfg) return null;
  try {
    const { data, error } = await publicClient(cfg)
      .database.from('products')
      .select(DETAIL_COLUMNS)
      .eq(column, value)
      .eq('is_active', true)
      .limit(1);
    if (error || !Array.isArray(data) || data.length === 0) return null;
    return mapDetail(data[0] as unknown as DetailRow);
  } catch {
    return null;
  }
}

export async function getProducts(): Promise<Product[]> {
  const remote = await fetchProductsFromInsforge();
  if (remote && remote.length > 0) return remote;
  return seedProductList();
}

export async function getProductDetail(slug: string): Promise<ProductDetail | null> {
  const remote = await fetchDetailFromInsforge('slug', slug);
  if (remote) return remote;
  return seedProductDetail(slug);
}

export async function getProductDetailById(id: string): Promise<ProductDetail | null> {
  const remote = await fetchDetailFromInsforge('id', id);
  if (remote) return remote;
  return seedProductDetailById(id);
}

/**
 * Private storage path for a product's deliverable. Server-side only — the
 * path is never sent to the browser. Reads the InsForge row with the service
 * key when configured, otherwise the seed catalog.
 */
export async function getProductFilePath(productId: string): Promise<string | null> {
  // Lazy import keeps the admin SDK out of any module evaluated for prerender.
  const { insforgeAdmin } = await import('./server/insforge');
  const admin = insforgeAdmin();
  if (admin) {
    try {
      const { data, error } = await admin.database
        .from('products')
        .select('file_path')
        .eq('id', productId)
        .limit(1);
      if (!error && Array.isArray(data) && data.length > 0) {
        const row = data[0] as { file_path?: string | null };
        if (row.file_path) return row.file_path;
      }
    } catch {
      // fall through to the seed path
    }
  }
  return seedFilePath(productId);
}
