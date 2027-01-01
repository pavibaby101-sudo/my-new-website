-- For a project created before the edition colour system existed.
-- Safe to re-run. InsForge: npx -y @insforge/cli db query --sql "<file>" (or paste in SQL editor).

ALTER TABLE product_editions ADD COLUMN IF NOT EXISTS glow TEXT;

-- Preset values per edition name (row values win in the app, so editing here
-- changes the product stage with no deploy).
UPDATE product_editions SET glow = v.glow, swatch = v.swatch, tint = v.tint,
       cover_bg = v.cover_bg, cover_ink = v.cover_ink
FROM (VALUES
  ('Cobalt',   '#3B6FD4', '#2B57B8', '#4F8BFF', '#10254F', '#EAF1FF'),
  ('Cloud',    '#E8E4DC', '#9A623E', '#D98A54', '#3A2418', '#F7EFE6'),
  ('Onyx',     '#1F2A28', '#286855', '#3FA483', '#0E241D', '#E6F5EF'),
  ('Obsidian', '#3F3E3A', '#6E5A3B', '#C9A46B', '#141311', '#E1E0CC'),
  ('Alabaster', '#E8E4DC', '#9A623E', '#D98A54', '#3A2418', '#F7EFE6')
) AS v(name, swatch, tint, glow, cover_bg, cover_ink)
WHERE product_editions.name = v.name
  AND (product_editions.glow IS NULL OR product_editions.name = 'Alabaster');
