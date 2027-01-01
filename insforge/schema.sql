-- Cinder storefront schema (InsForge / Postgres + PostgREST)
-- Run in the InsForge SQL editor or via `insforge db query --file insforge/schema.sql`.

-- ── products ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS products (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug            TEXT UNIQUE NOT NULL,
  name            TEXT NOT NULL,
  subtitle        TEXT,
  description     TEXT NOT NULL,
  format          TEXT DEFAULT 'Ebook · PDF + EPUB',
  cover_image     TEXT,
  cover_bg        TEXT DEFAULT '#0D0E12',
  cover_ink       TEXT DEFAULT '#E1E0CC',
  pages_count     INTEGER DEFAULT 180,
  price_inr       INTEGER NOT NULL CHECK (price_inr >= 0),   -- whole rupees
  is_active       BOOLEAN NOT NULL DEFAULT true,
  sort_order      INTEGER DEFAULT 0,
  badge           TEXT,
  features        JSONB NOT NULL DEFAULT '[]'::jsonb,
  file_path       TEXT,                                       -- private storage path for the deliverable
  created_at      TIMESTAMPTZ DEFAULT now(),
  updated_at      TIMESTAMPTZ DEFAULT now()
);

-- ── product_editions ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS product_editions (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id        UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  name              TEXT NOT NULL,           -- "Obsidian", "Alabaster", "Complete Bundle"
  swatch            TEXT NOT NULL,
  tint              TEXT,
  glow              TEXT,                    -- radial spotlight core + giant word colour
  cover_bg          TEXT,
  cover_ink         TEXT,
  cover_tagline     TEXT,
  cover_src         TEXT,                    -- optional transparent PNG/WebP mockup
  unavailable_tiers JSONB NOT NULL DEFAULT '[]'::jsonb,
  sort_order        INTEGER DEFAULT 0
);

-- ── product_licenses ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS product_licenses (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  label      TEXT NOT NULL,                  -- "Personal", "Commercial", "Extended"
  subtitle   TEXT,
  price_inr  INTEGER NOT NULL CHECK (price_inr >= 0),  -- server-authoritative price, whole rupees
  rating     NUMERIC(2,1) DEFAULT 4.9,
  reviews    INTEGER DEFAULT 0,
  sort_order INTEGER DEFAULT 0
);

-- ── product_chapters ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS product_chapters (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  number     TEXT NOT NULL,                  -- "01"
  title      TEXT NOT NULL,
  excerpt    TEXT,
  sort_order INTEGER DEFAULT 0
);

-- ── orders (server-only: no anon access) ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS orders (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  razorpay_order_id   TEXT UNIQUE NOT NULL,
  razorpay_payment_id TEXT,
  razorpay_signature  TEXT,
  product_id          UUID REFERENCES products(id),
  product_slug        TEXT,
  product_name        TEXT NOT NULL,
  edition_name        TEXT NOT NULL,
  license_label       TEXT NOT NULL,
  customer_name       TEXT,
  customer_email      TEXT,
  customer_phone      TEXT,
  amount_inr          INTEGER NOT NULL,      -- PAISE (₹499 → 49900); name kept for the order table contract
  currency            TEXT NOT NULL DEFAULT 'INR',
  status              TEXT NOT NULL DEFAULT 'created'
                      CHECK (status IN ('created','paid','failed','refunded')),
  download_token      UUID DEFAULT gen_random_uuid(),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  paid_at             TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS orders_status_idx ON orders(status);
CREATE INDEX IF NOT EXISTS orders_download_token_idx ON orders(download_token);

-- ── catalog_settings (server-only) ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS catalog_settings (
  id            INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  storage_bucket TEXT NOT NULL DEFAULT 'product-files',
  updated_at    TIMESTAMPTZ DEFAULT now()
);
INSERT INTO catalog_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- ── updated_at trigger for products ──────────────────────────────────────────
CREATE OR REPLACE FUNCTION set_products_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS products_updated_at ON products;
CREATE TRIGGER products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION set_products_updated_at();

-- ── RLS ──────────────────────────────────────────────────────────────────────
ALTER TABLE products         ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_editions ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_licenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders           ENABLE ROW LEVEL SECURITY;
ALTER TABLE catalog_settings ENABLE ROW LEVEL SECURITY;

-- The public (anon key) may only read active catalog rows. No writes.
DROP POLICY IF EXISTS "products public read active" ON products;
CREATE POLICY "products public read active" ON products
  FOR SELECT TO anon USING (is_active = true);

DROP POLICY IF EXISTS "editions public read active" ON product_editions;
CREATE POLICY "editions public read active" ON product_editions
  FOR SELECT TO anon
  USING (EXISTS (SELECT 1 FROM products p WHERE p.id = product_editions.product_id AND p.is_active));

DROP POLICY IF EXISTS "licenses public read active" ON product_licenses;
CREATE POLICY "licenses public read active" ON product_licenses
  FOR SELECT TO anon
  USING (EXISTS (SELECT 1 FROM products p WHERE p.id = product_licenses.product_id AND p.is_active));

DROP POLICY IF EXISTS "chapters public read active" ON product_chapters;
CREATE POLICY "chapters public read active" ON product_chapters
  FOR SELECT TO anon
  USING (EXISTS (SELECT 1 FROM products p WHERE p.id = product_chapters.product_id AND p.is_active));

-- orders: RLS enabled, no anon policies → only the service key (API routes) reads/writes.
-- catalog_settings: same.

-- ── Storage bucket for deliverables ──────────────────────────────────────────
-- Private bucket, no public read. Upload PDFs/EPUB/ZIPs with the CLI or dashboard, then
-- set products.file_path to the object key (e.g. "products/ship-faster-ebook.pdf").
INSERT INTO storage.buckets (name, public) VALUES ('product-files', false)
ON CONFLICT (name) DO NOTHING;
