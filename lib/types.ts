/**
 * Storefront types. The catalog is stored in InsForge (products,
 * product_editions, product_licenses, product_chapters) and mapped to these
 * shapes by lib/products.ts; lib/catalog.seed.json is the local fallback.
 * All prices are whole INR unless a name says paise.
 */

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  /** e.g. "Ebook · PDF + EPUB · 180 pages" */
  format: string;
  /** Optional cover image URL. Empty string → procedural 3D book cover. */
  coverImage: string;
  coverBg: string;
  coverInk: string;
  pagesCount: number;
  /** Base price in whole INR. License rows carry the authoritative price. */
  priceInr: number;
  isActive: boolean;
  sortOrder: number;
  badge?: string;
  features: string[];
}

export interface ProductEdition {
  id: string;
  name: string;
  /** CSS color for the swatch dot. */
  swatch: string;
  /** Backdrop tint behind the stage. */
  tint?: string;
  /** Radial spotlight core + giant word colour. */
  glow?: string;
  coverBg?: string;
  coverInk?: string;
  coverTagline?: string;
  /** Optional transparent book mockup (WebP/PNG) replacing the CSS cover. */
  coverSrc?: string;
  sortOrder: number;
  /** License labels that cannot be bought with this edition. */
  unavailableTiers?: string[];
}

export interface ProductLicense {
  id: string;
  label: string;
  subtitle?: string;
  /** Authoritative price in whole INR. */
  priceInr: number;
  rating?: number;
  reviews?: number;
  sortOrder: number;
}

export interface ProductChapter {
  id: string;
  number: string;
  title: string;
  excerpt?: string;
  sortOrder: number;
}

export interface ProductDetail extends Product {
  editions: ProductEdition[];
  licenses: ProductLicense[];
  chapters: ProductChapter[];
}

export type OrderStatus = 'created' | 'paid' | 'failed' | 'refunded';

export interface OrderRecord {
  id: string;
  razorpayOrderId: string;
  razorpayPaymentId?: string | null;
  razorpaySignature?: string | null;
  productId: string;
  productSlug: string;
  productName: string;
  editionName: string;
  licenseLabel: string;
  customerName?: string | null;
  customerEmail?: string | null;
  customerPhone?: string | null;
  /** Stored in paise. */
  amountPaise: number;
  currency: string;
  status: OrderStatus;
  downloadToken: string;
  createdAt: string;
  paidAt?: string | null;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: number;
}
