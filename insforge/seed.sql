-- Generated from lib/catalog.seed.json by insforge/gen-seed.mjs. Do not edit by hand.
-- Run after insforge/schema.sql. Safe to re-run (ON CONFLICT DO NOTHING).

INSERT INTO products (id, slug, name, subtitle, description, format, cover_image, cover_bg, cover_ink, pages_count, price_inr, is_active, sort_order, badge, features, file_path)
VALUES ('10000000-0000-4000-8000-000000000001', 'ship-faster-ebook', 'Ship Faster', 'The field guide to finishing what you start', 'A 180-page playbook for designers and developers who start more than they finish. Short chapters, hard rules, and a weekly shipping loop you can run forever.', 'Ebook · PDF + EPUB · 180 pages', '', '#0D0E12', '#E1E0CC', 180, 499, true, 1, 'Bestseller', '["180 pages, PDF + EPUB, DRM-free","8 chapters with end-of-chapter checks","The weekly shipping loop worksheet","Lifetime updates for the current edition"]'::jsonb, 'products/ship-faster-ebook.pdf')
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_editions (id, product_id, name, swatch, tint, glow, cover_bg, cover_ink, cover_tagline, cover_src, unavailable_tiers, sort_order)
VALUES ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'Cobalt', '#3B6FD4', '#2B57B8', '#4F8BFF', '#10254F', '#EAF1FF', 'Cobalt foil edition', NULL, '[]'::jsonb, 1)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_editions (id, product_id, name, swatch, tint, glow, cover_bg, cover_ink, cover_tagline, cover_src, unavailable_tiers, sort_order)
VALUES ('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001', 'Cloud', '#E8E4DC', '#9A623E', '#D98A54', '#3A2418', '#F7EFE6', 'Cloud paper, warm ink', NULL, '[]'::jsonb, 2)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_editions (id, product_id, name, swatch, tint, glow, cover_bg, cover_ink, cover_tagline, cover_src, unavailable_tiers, sort_order)
VALUES ('20000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000001', 'Onyx', '#1F2A28', '#286855', '#3FA483', '#0E241D', '#E6F5EF', 'Onyx boards, emerald foil', NULL, '[]'::jsonb, 3)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_editions (id, product_id, name, swatch, tint, glow, cover_bg, cover_ink, cover_tagline, cover_src, unavailable_tiers, sort_order)
VALUES ('20000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000001', 'Obsidian', '#3F3E3A', '#6E5A3B', '#C9A46B', '#141311', '#E1E0CC', 'The original black cover', NULL, '[]'::jsonb, 4)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_licenses (id, product_id, label, subtitle, price_inr, rating, reviews, sort_order)
VALUES ('30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'Personal', 'Single reader', 499, 4.9, 412, 1)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_licenses (id, product_id, label, subtitle, price_inr, rating, reviews, sort_order)
VALUES ('30000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001', 'Commercial', 'Use in client work', 999, 4.9, 186, 2)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_licenses (id, product_id, label, subtitle, price_inr, rating, reviews, sort_order)
VALUES ('30000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000001', 'Extended', 'Team of up to 10', 1999, 4.8, 57, 3)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_chapters (id, product_id, number, title, excerpt, sort_order)
VALUES ('40000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', '01', 'Scope Small', 'The smaller the promise, the sooner it ships. How to cut a project to the one thing worth finishing.', 1)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_chapters (id, product_id, number, title, excerpt, sort_order)
VALUES ('40000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001', '02', 'Ship Daily', 'A daily shipping habit beats a launch week. The two-hour rule and why it works.', 2)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_chapters (id, product_id, number, title, excerpt, sort_order)
VALUES ('40000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000001', '03', 'The One-Page Brief', 'Write the brief on one page or do not start. The five lines every project needs.', 3)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_chapters (id, product_id, number, title, excerpt, sort_order)
VALUES ('40000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000001', '04', 'Cut the Ceremony', 'Stand-ups, status docs and approval chains that keep work from moving — and what to use instead.', 4)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_chapters (id, product_id, number, title, excerpt, sort_order)
VALUES ('40000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000001', '05', 'Feedback Loops', 'Ask for the right feedback in the right order, from the right one person.', 5)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_chapters (id, product_id, number, title, excerpt, sort_order)
VALUES ('40000000-0000-4000-8000-000000000006', '10000000-0000-4000-8000-000000000001', '06', 'Pricing Your Work', 'Charge for the outcome, not the hours. Three pricing shapes and when each fits.', 6)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_chapters (id, product_id, number, title, excerpt, sort_order)
VALUES ('40000000-0000-4000-8000-000000000007', '10000000-0000-4000-8000-000000000001', '07', 'Launch Day', 'A launch is a rehearsal, not a verdict. The checklist that keeps it calm.', 7)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_chapters (id, product_id, number, title, excerpt, sort_order)
VALUES ('40000000-0000-4000-8000-000000000008', '10000000-0000-4000-8000-000000000001', '08', 'Keep Shipping', 'The weekly loop, the review, and how to start the next one before the dust settles.', 8)
ON CONFLICT (id) DO NOTHING;

INSERT INTO products (id, slug, name, subtitle, description, format, cover_image, cover_bg, cover_ink, pages_count, price_inr, is_active, sort_order, badge, features, file_path)
VALUES ('10000000-0000-4000-8000-000000000002', 'ui-kit-pro', 'UI Kit Pro', '122 components, one token set', 'The complete design-and-code kit: 122 components for React and Figma, dark and light from one token set, every state drawn, focus rings included.', 'UI kit · Figma + React', '', '#0C0D10', '#E1E0CC', 122, 999, true, 2, NULL, '["122 components, 14 patterns","Figma library and React source","Dark and light from one token set","Keyboard and focus states on every control"]'::jsonb, 'products/ui-kit-pro.zip')
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_editions (id, product_id, name, swatch, tint, glow, cover_bg, cover_ink, cover_tagline, cover_src, unavailable_tiers, sort_order)
VALUES ('20000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000002', 'Cobalt', '#3B6FD4', '#2B57B8', '#4F8BFF', '#10254F', '#EAF1FF', 'Cobalt foil edition', NULL, '[]'::jsonb, 1)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_editions (id, product_id, name, swatch, tint, glow, cover_bg, cover_ink, cover_tagline, cover_src, unavailable_tiers, sort_order)
VALUES ('20000000-0000-4000-8000-000000000006', '10000000-0000-4000-8000-000000000002', 'Cloud', '#E8E4DC', '#9A623E', '#D98A54', '#3A2418', '#F7EFE6', 'Cloud paper, warm ink', NULL, '[]'::jsonb, 2)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_editions (id, product_id, name, swatch, tint, glow, cover_bg, cover_ink, cover_tagline, cover_src, unavailable_tiers, sort_order)
VALUES ('20000000-0000-4000-8000-000000000007', '10000000-0000-4000-8000-000000000002', 'Onyx', '#1F2A28', '#286855', '#3FA483', '#0E241D', '#E6F5EF', 'Onyx boards, emerald foil', NULL, '[]'::jsonb, 3)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_editions (id, product_id, name, swatch, tint, glow, cover_bg, cover_ink, cover_tagline, cover_src, unavailable_tiers, sort_order)
VALUES ('20000000-0000-4000-8000-000000000008', '10000000-0000-4000-8000-000000000002', 'Obsidian', '#3F3E3A', '#6E5A3B', '#C9A46B', '#141311', '#E1E0CC', 'The original black cover', NULL, '[]'::jsonb, 4)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_licenses (id, product_id, label, subtitle, price_inr, rating, reviews, sort_order)
VALUES ('30000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000002', 'Personal', 'Solo projects', 999, 4.9, 208, 1)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_licenses (id, product_id, label, subtitle, price_inr, rating, reviews, sort_order)
VALUES ('30000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000002', 'Commercial', 'Client projects', 1999, 4.8, 94, 2)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_licenses (id, product_id, label, subtitle, price_inr, rating, reviews, sort_order)
VALUES ('30000000-0000-4000-8000-000000000006', '10000000-0000-4000-8000-000000000002', 'Extended', 'Team of up to 10', 3499, 4.9, 31, 3)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_chapters (id, product_id, number, title, excerpt, sort_order)
VALUES ('40000000-0000-4000-8000-000000000009', '10000000-0000-4000-8000-000000000002', '01', 'Foundations', 'Spacing, radii, type and the four-token scale everything else is built from.', 1)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_chapters (id, product_id, number, title, excerpt, sort_order)
VALUES ('40000000-0000-4000-8000-000000000010', '10000000-0000-4000-8000-000000000002', '02', 'Buttons & Inputs', 'Every state drawn — rest, hover, active, focus, disabled, loading.', 2)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_chapters (id, product_id, number, title, excerpt, sort_order)
VALUES ('40000000-0000-4000-8000-000000000011', '10000000-0000-4000-8000-000000000002', '03', 'Navigation', 'Top bars, side rails, tabs and breadcrumbs that share one rhythm.', 3)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_chapters (id, product_id, number, title, excerpt, sort_order)
VALUES ('40000000-0000-4000-8000-000000000012', '10000000-0000-4000-8000-000000000002', '04', 'Overlays', 'Dialogs, sheets, popovers, tooltips — focus-trapped and scroll-locked.', 4)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_chapters (id, product_id, number, title, excerpt, sort_order)
VALUES ('40000000-0000-4000-8000-000000000013', '10000000-0000-4000-8000-000000000002', '05', 'Data Display', 'Tables, stat cards, charts and empty states that never shift layout.', 5)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_chapters (id, product_id, number, title, excerpt, sort_order)
VALUES ('40000000-0000-4000-8000-000000000014', '10000000-0000-4000-8000-000000000002', '06', 'Tokens & Theming', 'One token file, two themes, zero overrides. How the preset stays honest.', 6)
ON CONFLICT (id) DO NOTHING;

INSERT INTO products (id, slug, name, subtitle, description, format, cover_image, cover_bg, cover_ink, pages_count, price_inr, is_active, sort_order, badge, features, file_path)
VALUES ('10000000-0000-4000-8000-000000000003', 'notion-productivity-os', 'Notion Productivity OS', 'One workspace for the week', 'A Notion setup for planning, tasks, habits and a five-minute weekly review. Duplicate it once and run your week from a single page.', 'Template · Notion workspace', '', '#0E0F0B', '#E1E0CC', 24, 299, true, 3, NULL, '["Weekly planner, task board and habit tracker","Five-minute weekly review template","Rollover dates that do not break when a week ends","Video walkthrough and duplicate link"]'::jsonb, 'products/notion-productivity-os.zip')
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_editions (id, product_id, name, swatch, tint, glow, cover_bg, cover_ink, cover_tagline, cover_src, unavailable_tiers, sort_order)
VALUES ('20000000-0000-4000-8000-000000000009', '10000000-0000-4000-8000-000000000003', 'Cobalt', '#3B6FD4', '#2B57B8', '#4F8BFF', '#10254F', '#EAF1FF', 'Cobalt foil edition', NULL, '[]'::jsonb, 1)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_editions (id, product_id, name, swatch, tint, glow, cover_bg, cover_ink, cover_tagline, cover_src, unavailable_tiers, sort_order)
VALUES ('20000000-0000-4000-8000-000000000010', '10000000-0000-4000-8000-000000000003', 'Cloud', '#E8E4DC', '#9A623E', '#D98A54', '#3A2418', '#F7EFE6', 'Cloud paper, warm ink', NULL, '[]'::jsonb, 2)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_editions (id, product_id, name, swatch, tint, glow, cover_bg, cover_ink, cover_tagline, cover_src, unavailable_tiers, sort_order)
VALUES ('20000000-0000-4000-8000-000000000011', '10000000-0000-4000-8000-000000000003', 'Onyx', '#1F2A28', '#286855', '#3FA483', '#0E241D', '#E6F5EF', 'Onyx boards, emerald foil', NULL, '[]'::jsonb, 3)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_editions (id, product_id, name, swatch, tint, glow, cover_bg, cover_ink, cover_tagline, cover_src, unavailable_tiers, sort_order)
VALUES ('20000000-0000-4000-8000-000000000012', '10000000-0000-4000-8000-000000000003', 'Obsidian', '#3F3E3A', '#6E5A3B', '#C9A46B', '#141311', '#E1E0CC', 'The original black cover', NULL, '[]'::jsonb, 4)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_licenses (id, product_id, label, subtitle, price_inr, rating, reviews, sort_order)
VALUES ('30000000-0000-4000-8000-000000000007', '10000000-0000-4000-8000-000000000003', 'Personal', 'Your own workspace', 299, 4.8, 118, 1)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_licenses (id, product_id, label, subtitle, price_inr, rating, reviews, sort_order)
VALUES ('30000000-0000-4000-8000-000000000008', '10000000-0000-4000-8000-000000000003', 'Commercial', 'Share with clients', 599, 4.7, 44, 2)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_licenses (id, product_id, label, subtitle, price_inr, rating, reviews, sort_order)
VALUES ('30000000-0000-4000-8000-000000000009', '10000000-0000-4000-8000-000000000003', 'Extended', 'Team of up to 10', 1299, 4.9, 12, 3)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_chapters (id, product_id, number, title, excerpt, sort_order)
VALUES ('40000000-0000-4000-8000-000000000015', '10000000-0000-4000-8000-000000000003', '01', 'Set Up In Ten Minutes', 'Duplicate the workspace, pin the home page, and archive the sample week.', 1)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_chapters (id, product_id, number, title, excerpt, sort_order)
VALUES ('40000000-0000-4000-8000-000000000016', '10000000-0000-4000-8000-000000000003', '02', 'The Weekly Page', 'One page per week: outcomes, calendar, tasks and notes in one column.', 2)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_chapters (id, product_id, number, title, excerpt, sort_order)
VALUES ('40000000-0000-4000-8000-000000000017', '10000000-0000-4000-8000-000000000003', '03', 'Tasks That Roll Over', 'Relation-based tasks that carry unfinished work forward without duplicating rows.', 3)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_chapters (id, product_id, number, title, excerpt, sort_order)
VALUES ('40000000-0000-4000-8000-000000000018', '10000000-0000-4000-8000-000000000003', '04', 'The Five-Minute Review', 'The Friday ritual: clear, celebrate, choose next week''s three outcomes.', 4)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_chapters (id, product_id, number, title, excerpt, sort_order)
VALUES ('40000000-0000-4000-8000-000000000019', '10000000-0000-4000-8000-000000000003', '05', 'Habits & Streaks', 'A tiny tracker that hides itself when the week is already full.', 5)
ON CONFLICT (id) DO NOTHING;

INSERT INTO products (id, slug, name, subtitle, description, format, cover_image, cover_bg, cover_ink, pages_count, price_inr, is_active, sort_order, badge, features, file_path)
VALUES ('10000000-0000-4000-8000-000000000004', 'lightroom-preset-pack', 'Lightroom Preset Pack', '24 film looks for dark frames', 'Twenty-four Lightroom and ACR presets built for low light: tungsten streets, neon, and window-lit portraits — with a one-click install guide.', 'Presets · XMP + DNG · 24 looks', '', '#12100D', '#E1E0CC', 24, 399, true, 4, NULL, '["24 presets for Lightroom Classic, CC and ACR","XMP and DNG formats included","Tuned for tungsten, neon and low-key portraits","One-click install guide"]'::jsonb, 'products/lightroom-preset-pack.zip')
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_editions (id, product_id, name, swatch, tint, glow, cover_bg, cover_ink, cover_tagline, cover_src, unavailable_tiers, sort_order)
VALUES ('20000000-0000-4000-8000-000000000013', '10000000-0000-4000-8000-000000000004', 'Cobalt', '#3B6FD4', '#2B57B8', '#4F8BFF', '#10254F', '#EAF1FF', 'Cobalt foil edition', NULL, '[]'::jsonb, 1)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_editions (id, product_id, name, swatch, tint, glow, cover_bg, cover_ink, cover_tagline, cover_src, unavailable_tiers, sort_order)
VALUES ('20000000-0000-4000-8000-000000000014', '10000000-0000-4000-8000-000000000004', 'Cloud', '#E8E4DC', '#9A623E', '#D98A54', '#3A2418', '#F7EFE6', 'Cloud paper, warm ink', NULL, '[]'::jsonb, 2)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_editions (id, product_id, name, swatch, tint, glow, cover_bg, cover_ink, cover_tagline, cover_src, unavailable_tiers, sort_order)
VALUES ('20000000-0000-4000-8000-000000000015', '10000000-0000-4000-8000-000000000004', 'Onyx', '#1F2A28', '#286855', '#3FA483', '#0E241D', '#E6F5EF', 'Onyx boards, emerald foil', NULL, '[]'::jsonb, 3)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_editions (id, product_id, name, swatch, tint, glow, cover_bg, cover_ink, cover_tagline, cover_src, unavailable_tiers, sort_order)
VALUES ('20000000-0000-4000-8000-000000000016', '10000000-0000-4000-8000-000000000004', 'Obsidian', '#3F3E3A', '#6E5A3B', '#C9A46B', '#141311', '#E1E0CC', 'The original black cover', NULL, '[]'::jsonb, 4)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_licenses (id, product_id, label, subtitle, price_inr, rating, reviews, sort_order)
VALUES ('30000000-0000-4000-8000-000000000010', '10000000-0000-4000-8000-000000000004', 'Personal', 'Personal photos', 399, 4.8, 96, 1)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_licenses (id, product_id, label, subtitle, price_inr, rating, reviews, sort_order)
VALUES ('30000000-0000-4000-8000-000000000011', '10000000-0000-4000-8000-000000000004', 'Commercial', 'Paid shoots', 799, 4.8, 41, 2)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_licenses (id, product_id, label, subtitle, price_inr, rating, reviews, sort_order)
VALUES ('30000000-0000-4000-8000-000000000012', '10000000-0000-4000-8000-000000000004', 'Extended', 'Studio of up to 10', 1499, 4.9, 9, 3)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_chapters (id, product_id, number, title, excerpt, sort_order)
VALUES ('40000000-0000-4000-8000-000000000020', '10000000-0000-4000-8000-000000000004', '01', 'Install In Lightroom', 'Import the XMP pack in three clicks, or the DNGs on mobile.', 1)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_chapters (id, product_id, number, title, excerpt, sort_order)
VALUES ('40000000-0000-4000-8000-000000000021', '10000000-0000-4000-8000-000000000004', '02', 'Warm Tungsten', 'Six looks for streetlights and window glow at 2700K.', 2)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_chapters (id, product_id, number, title, excerpt, sort_order)
VALUES ('40000000-0000-4000-8000-000000000022', '10000000-0000-4000-8000-000000000004', '03', 'Night Streets', 'Neon at high ISO without the colour noise.', 3)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_chapters (id, product_id, number, title, excerpt, sort_order)
VALUES ('40000000-0000-4000-8000-000000000023', '10000000-0000-4000-8000-000000000004', '04', 'Skin At Dusk', 'Portrait looks that keep skin warm while the background cools.', 4)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_chapters (id, product_id, number, title, excerpt, sort_order)
VALUES ('40000000-0000-4000-8000-000000000024', '10000000-0000-4000-8000-000000000004', '05', 'Export Recipe', 'Sharpening, grain and export settings that keep the look intact.', 5)
ON CONFLICT (id) DO NOTHING;

INSERT INTO products (id, slug, name, subtitle, description, format, cover_image, cover_bg, cover_ink, pages_count, price_inr, is_active, sort_order, badge, features, file_path)
VALUES ('10000000-0000-4000-8000-000000000005', 'icon-library-2000', 'Icon Library 2000', 'Two thousand icons on one grid', '2,000 icons on a 24px grid in three weights. SVG, React and Figma components, drawn to sit cleanly next to type.', 'Icons · 2,000 SVGs · React + Figma', '', '#0C0D10', '#E1E0CC', 2000, 499, true, 5, NULL, '["2,000 icons in three weights","SVG, React components and Figma variants","24px grid, pixel-snapped strokes","Searchable index with copy-ready snippets"]'::jsonb, 'products/icon-library-2000.zip')
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_editions (id, product_id, name, swatch, tint, glow, cover_bg, cover_ink, cover_tagline, cover_src, unavailable_tiers, sort_order)
VALUES ('20000000-0000-4000-8000-000000000017', '10000000-0000-4000-8000-000000000005', 'Cobalt', '#3B6FD4', '#2B57B8', '#4F8BFF', '#10254F', '#EAF1FF', 'Cobalt foil edition', NULL, '[]'::jsonb, 1)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_editions (id, product_id, name, swatch, tint, glow, cover_bg, cover_ink, cover_tagline, cover_src, unavailable_tiers, sort_order)
VALUES ('20000000-0000-4000-8000-000000000018', '10000000-0000-4000-8000-000000000005', 'Cloud', '#E8E4DC', '#9A623E', '#D98A54', '#3A2418', '#F7EFE6', 'Cloud paper, warm ink', NULL, '[]'::jsonb, 2)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_editions (id, product_id, name, swatch, tint, glow, cover_bg, cover_ink, cover_tagline, cover_src, unavailable_tiers, sort_order)
VALUES ('20000000-0000-4000-8000-000000000019', '10000000-0000-4000-8000-000000000005', 'Onyx', '#1F2A28', '#286855', '#3FA483', '#0E241D', '#E6F5EF', 'Onyx boards, emerald foil', NULL, '[]'::jsonb, 3)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_editions (id, product_id, name, swatch, tint, glow, cover_bg, cover_ink, cover_tagline, cover_src, unavailable_tiers, sort_order)
VALUES ('20000000-0000-4000-8000-000000000020', '10000000-0000-4000-8000-000000000005', 'Obsidian', '#3F3E3A', '#6E5A3B', '#C9A46B', '#141311', '#E1E0CC', 'The original black cover', NULL, '[]'::jsonb, 4)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_licenses (id, product_id, label, subtitle, price_inr, rating, reviews, sort_order)
VALUES ('30000000-0000-4000-8000-000000000013', '10000000-0000-4000-8000-000000000005', 'Personal', 'Solo projects', 499, 4.9, 152, 1)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_licenses (id, product_id, label, subtitle, price_inr, rating, reviews, sort_order)
VALUES ('30000000-0000-4000-8000-000000000014', '10000000-0000-4000-8000-000000000005', 'Commercial', 'Client projects', 999, 4.8, 63, 2)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_licenses (id, product_id, label, subtitle, price_inr, rating, reviews, sort_order)
VALUES ('30000000-0000-4000-8000-000000000015', '10000000-0000-4000-8000-000000000005', 'Extended', 'Team of up to 10', 1999, 4.9, 18, 3)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_chapters (id, product_id, number, title, excerpt, sort_order)
VALUES ('40000000-0000-4000-8000-000000000025', '10000000-0000-4000-8000-000000000005', '01', 'The 24px Grid', 'Why every icon shares one optical frame, and how to draw inside it.', 1)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_chapters (id, product_id, number, title, excerpt, sort_order)
VALUES ('40000000-0000-4000-8000-000000000026', '10000000-0000-4000-8000-000000000005', '02', 'Stroke Weights', '1.5 and 2px strokes that stay legible at 16px.', 2)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_chapters (id, product_id, number, title, excerpt, sort_order)
VALUES ('40000000-0000-4000-8000-000000000027', '10000000-0000-4000-8000-000000000005', '03', 'Search & Naming', 'The naming scheme that makes 2,000 icons findable.', 3)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_chapters (id, product_id, number, title, excerpt, sort_order)
VALUES ('40000000-0000-4000-8000-000000000028', '10000000-0000-4000-8000-000000000005', '04', 'React Components', 'Tree-shakable imports and one Icon wrapper.', 4)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_chapters (id, product_id, number, title, excerpt, sort_order)
VALUES ('40000000-0000-4000-8000-000000000029', '10000000-0000-4000-8000-000000000005', '05', 'License Terms', 'What Personal, Commercial and Extended each cover.', 5)
ON CONFLICT (id) DO NOTHING;

INSERT INTO products (id, slug, name, subtitle, description, format, cover_image, cover_bg, cover_ink, pages_count, price_inr, is_active, sort_order, badge, features, file_path)
VALUES ('10000000-0000-4000-8000-000000000006', 'video-lut-pack', 'Video LUT Pack', '18 colour grades for dark footage', 'Eighteen cinematic LUTs in .cube format for Resolve, Premiere and Final Cut — tested for low-key footage, warm skin and night exteriors.', 'LUTs · .cube · 18 grades', '', '#0C0D10', '#E1E0CC', 18, 599, true, 6, NULL, '["18 LUTs in .cube format (33-grid)","Works in Resolve, Premiere and Final Cut","Tested on low-key, tungsten and night footage","Before/after reference frames included"]'::jsonb, 'products/video-lut-pack.zip')
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_editions (id, product_id, name, swatch, tint, glow, cover_bg, cover_ink, cover_tagline, cover_src, unavailable_tiers, sort_order)
VALUES ('20000000-0000-4000-8000-000000000021', '10000000-0000-4000-8000-000000000006', 'Cobalt', '#3B6FD4', '#2B57B8', '#4F8BFF', '#10254F', '#EAF1FF', 'Cobalt foil edition', NULL, '[]'::jsonb, 1)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_editions (id, product_id, name, swatch, tint, glow, cover_bg, cover_ink, cover_tagline, cover_src, unavailable_tiers, sort_order)
VALUES ('20000000-0000-4000-8000-000000000022', '10000000-0000-4000-8000-000000000006', 'Cloud', '#E8E4DC', '#9A623E', '#D98A54', '#3A2418', '#F7EFE6', 'Cloud paper, warm ink', NULL, '[]'::jsonb, 2)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_editions (id, product_id, name, swatch, tint, glow, cover_bg, cover_ink, cover_tagline, cover_src, unavailable_tiers, sort_order)
VALUES ('20000000-0000-4000-8000-000000000023', '10000000-0000-4000-8000-000000000006', 'Onyx', '#1F2A28', '#286855', '#3FA483', '#0E241D', '#E6F5EF', 'Onyx boards, emerald foil', NULL, '[]'::jsonb, 3)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_editions (id, product_id, name, swatch, tint, glow, cover_bg, cover_ink, cover_tagline, cover_src, unavailable_tiers, sort_order)
VALUES ('20000000-0000-4000-8000-000000000024', '10000000-0000-4000-8000-000000000006', 'Obsidian', '#3F3E3A', '#6E5A3B', '#C9A46B', '#141311', '#E1E0CC', 'The original black cover', NULL, '[]'::jsonb, 4)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_licenses (id, product_id, label, subtitle, price_inr, rating, reviews, sort_order)
VALUES ('30000000-0000-4000-8000-000000000016', '10000000-0000-4000-8000-000000000006', 'Personal', 'Personal edits', 599, 4.8, 74, 1)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_licenses (id, product_id, label, subtitle, price_inr, rating, reviews, sort_order)
VALUES ('30000000-0000-4000-8000-000000000017', '10000000-0000-4000-8000-000000000006', 'Commercial', 'Client films', 1199, 4.8, 33, 2)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_licenses (id, product_id, label, subtitle, price_inr, rating, reviews, sort_order)
VALUES ('30000000-0000-4000-8000-000000000018', '10000000-0000-4000-8000-000000000006', 'Extended', 'Studio of up to 10', 2499, 4.9, 7, 3)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_chapters (id, product_id, number, title, excerpt, sort_order)
VALUES ('40000000-0000-4000-8000-000000000030', '10000000-0000-4000-8000-000000000006', '01', 'Importing LUTs', 'Where the .cube files go in Resolve, Premiere and Final Cut.', 1)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_chapters (id, product_id, number, title, excerpt, sort_order)
VALUES ('40000000-0000-4000-8000-000000000031', '10000000-0000-4000-8000-000000000006', '02', 'Night Exteriors', 'Six grades that keep the blacks deep without crushing them.', 2)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_chapters (id, product_id, number, title, excerpt, sort_order)
VALUES ('40000000-0000-4000-8000-000000000032', '10000000-0000-4000-8000-000000000006', '03', 'Tungsten Interiors', 'Warm rooms lit by one practical, graded calmly.', 3)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_chapters (id, product_id, number, title, excerpt, sort_order)
VALUES ('40000000-0000-4000-8000-000000000033', '10000000-0000-4000-8000-000000000006', '04', 'Skin Tones', 'How to pull the grade back to protect faces in mixed light.', 4)
ON CONFLICT (id) DO NOTHING;
INSERT INTO product_chapters (id, product_id, number, title, excerpt, sort_order)
VALUES ('40000000-0000-4000-8000-000000000034', '10000000-0000-4000-8000-000000000006', '05', 'Finishing Pass', 'Grain, halation and the final contrast trim.', 5)
ON CONFLICT (id) DO NOTHING;
