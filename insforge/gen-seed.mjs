// Generates insforge/seed.sql from lib/catalog.seed.json.
// Usage: node insforge/gen-seed.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const seed = JSON.parse(readFileSync(join(here, '..', 'lib', 'catalog.seed.json'), 'utf8'));

const q = (v) => (v == null ? 'NULL' : `'${String(v).replace(/'/g, "''")}'`);
const b = (v) => (v ? 'true' : 'false');
const j = (v) => `'${JSON.stringify(v ?? []).replace(/'/g, "''")}'::jsonb`;
const n = (v) => (v == null ? 'NULL' : String(Number(v)));

const out = [];
out.push('-- Generated from lib/catalog.seed.json by insforge/gen-seed.mjs. Do not edit by hand.');
out.push('-- Run after insforge/schema.sql. Safe to re-run (ON CONFLICT DO NOTHING).');
out.push('');

for (const p of seed.products) {
  out.push(
    `INSERT INTO products (id, slug, name, subtitle, description, format, cover_image, cover_bg, cover_ink, pages_count, price_inr, is_active, sort_order, badge, features, file_path)\n` +
      `VALUES (${q(p.id)}, ${q(p.slug)}, ${q(p.name)}, ${q(p.subtitle)}, ${q(p.description)}, ${q(p.format)}, ${q(p.coverImage)}, ${q(p.coverBg)}, ${q(p.coverInk)}, ${n(p.pagesCount)}, ${n(p.priceInr)}, ${b(p.isActive)}, ${n(p.sortOrder)}, ${p.badge ? q(p.badge) : 'NULL'}, ${j(p.features)}, ${q(p.filePath)})\n` +
      `ON CONFLICT (id) DO NOTHING;`,
  );
  for (const e of p.editions) {
    out.push(
      `INSERT INTO product_editions (id, product_id, name, swatch, tint, glow, cover_bg, cover_ink, cover_tagline, cover_src, unavailable_tiers, sort_order)\n` +
        `VALUES (${q(e.id)}, ${q(p.id)}, ${q(e.name)}, ${q(e.swatch)}, ${q(e.tint)}, ${q(e.glow)}, ${q(e.coverBg)}, ${q(e.coverInk)}, ${q(e.coverTagline)}, ${e.coverSrc ? q(e.coverSrc) : 'NULL'}, ${j(e.unavailableTiers)}, ${n(e.sortOrder)})\n` +
        `ON CONFLICT (id) DO NOTHING;`,
    );
  }
  for (const l of p.licenses) {
    out.push(
      `INSERT INTO product_licenses (id, product_id, label, subtitle, price_inr, rating, reviews, sort_order)\n` +
        `VALUES (${q(l.id)}, ${q(p.id)}, ${q(l.label)}, ${q(l.subtitle)}, ${n(l.priceInr)}, ${n(l.rating)}, ${n(l.reviews)}, ${n(l.sortOrder)})\n` +
        `ON CONFLICT (id) DO NOTHING;`,
    );
  }
  for (const c of p.chapters) {
    out.push(
      `INSERT INTO product_chapters (id, product_id, number, title, excerpt, sort_order)\n` +
        `VALUES (${q(c.id)}, ${q(p.id)}, ${q(c.number)}, ${q(c.title)}, ${q(c.excerpt)}, ${n(c.sortOrder)})\n` +
        `ON CONFLICT (id) DO NOTHING;`,
    );
  }
  out.push('');
}

writeFileSync(join(here, 'seed.sql'), out.join('\n'), 'utf8');
console.log(`wrote insforge/seed.sql (${seed.products.length} products)`);
