-- 2026-12-23 — six live products, a status for every project, the Selected set, what stays
-- published, and an explicit order. Needs db/migrations/2026-12-23_project_display_fields.sql first.
--
-- Rows are matched by TRIM(title), not id: production ids are UUIDs for the projects added
-- from the admin, and local copies differ. Safe to run twice (INSERT OR IGNORE + UPDATEs).
--
-- Images for the new projects point at each product's own share image and icon. To copy them
-- into R2, open the project in /admin and use "Import from URL".

-- ── New projects ───────────────────────────────────────────────────────────

INSERT OR IGNORE INTO projects (id, title, category, year, thumbnail_url, thumbnail_alt, tags,
  overview_description, overview_client, overview_duration, overview_role,
  details_challenge, details_solution, details_results, gallery_images, links,
  featured, status, icon_url, accent_color, sort_order, published)
VALUES
('tinsdo', 'Tinsdo', 'DESKTOP', '2026',
  'https://tinsdo.vercel.app/tinsdo-share.png', 'Tinsdo, a calm AI planner for Mac',
  '["macOS","AI","Planner"]',
  'A calm AI planner for the Mac. Tinsdo turns what you need to do into a day you can actually get through, without the noise of a full project tool. In early access.',
  'Personal project', 'Ongoing', 'Creator',
  '', '', '[]', '[]',
  '[{"label":"Website","url":"https://tinsdo.vercel.app"}]',
  1, 'building', 'https://tinsdo.vercel.app/tinsdo-icon.svg', '', 2, 1),

('gally', 'Gally', 'WEB', '2026',
  '', 'Gally',
  '["Finance","PWA","Offline"]',
  'A calm money app for tracking bank, mobile money and cash in one place. No sign-up: your numbers stay with you.',
  'Personal project', '', 'Creator',
  '', '', '[]', '[]',
  '[{"label":"Website","url":"https://gally.hearvie.dev"}]',
  1, 'shipped', 'https://gally.hearvie.dev/assets/brand/app-icon.svg', '', 3, 1),

('filla', 'Filla', 'WEB', '2026',
  'https://www.fillaesports.com/api/og/default', 'Filla esports',
  '["Esports","Web"]',
  'The record of West African esports: players, teams and results from Ghana and Nigeria in one place.',
  'Personal project', '', 'Creator',
  '', '', '[]', '[]',
  '[{"label":"Website","url":"https://www.fillaesports.com"}]',
  1, 'shipped', '', '', 4, 1),

('chale', 'Chale', 'TOOL', '2026',
  'https://chale-lac.vercel.app/og.png', 'Chale, a Discord bot over MCP',
  '["Go","Discord","MCP"]',
  'A Discord bot that speaks MCP, shipped as one static Go binary. 18 tools, covered by more than 120 tests.',
  'Personal project', '', 'Creator',
  '', '', '["18 tools exposed over MCP","120+ tests","One static Go binary"]', '[]',
  '[{"label":"Website","url":"https://chale-lac.vercel.app"},{"label":"GitHub","url":"https://github.com/oti-adjei/chale"}]',
  0, 'shipped', 'https://chale-lac.vercel.app/favicon.svg', '', 5, 1),

('mote', 'Mote', 'TOOL', '2026',
  '', 'Mote',
  '["Components","Motion","Design system"]',
  'A component library for designed shapes and motion. Pre-release.',
  'Personal project', 'Ongoing', 'Creator',
  '', '', '[]', '[]',
  '[{"label":"Website","url":"https://mote.hearvie.dev"}]',
  0, 'building', '', '', 6, 1),

('hear-am', 'Hear Am', 'DESKTOP', '2026',
  'https://hear-am.vercel.app/assets/og-image.png', 'Hear Am',
  '["macOS","Audio","Swift"]',
  'Per-app audio routing for macOS 14.2 and later: send each app''s sound to the output you choose. Started as a learning experiment, now a product in public beta.',
  'Personal project', '', 'Creator',
  '', '', '[]', '[]',
  '[{"label":"Website","url":"https://hear-am.vercel.app"}]',
  0, 'shipped', 'https://hear-am.vercel.app/assets/icon-32.png', '', 7, 1);

-- ── Fixes to existing rows ─────────────────────────────────────────────────

-- Zook: trailing space in the title, a link with no label or scheme, category WEB → TOOL.
UPDATE projects SET
  title = 'Zook',
  category = 'TOOL',
  links = '[{"label":"Website","url":"https://zook.hearvie.dev"},{"label":"GitHub","url":"https://github.com/oti-adjei/zook"}]',
  overview_role = REPLACE(overview_role, 'maintaner', 'maintainer'),
  published = 1
WHERE TRIM(title) = 'Zook';

-- PriPri: link the live site.
UPDATE projects SET
  links = '[{"label":"Website","url":"https://pripri-delta.vercel.app"}]'
WHERE TRIM(title) = 'PriPri' AND (links IS NULL OR links = '' OR links = '[]');

-- Wolevo: stray "▎" pasted into the role and challenge.
UPDATE projects SET
  overview_role = TRIM(REPLACE(overview_role, '▎', '')),
  details_challenge = TRIM(REPLACE(details_challenge, '▎', '')),
  details_solution = TRIM(REPLACE(details_solution, '▎', ''))
WHERE TRIM(title) = 'Wolevo';

-- Hear Am: shipped as a beta (for a database that already has the earlier insert).
UPDATE projects SET
  overview_description = 'Per-app audio routing for macOS 14.2 and later: send each app''s sound to the output you choose. Started as a learning experiment, now a product in public beta.'
WHERE TRIM(title) = 'Hear Am';

-- Nagye Boutique: the name was misspelled "Nagyique". Built through Senvon Studio.
-- The live-site URL is left as it is (nagyiqueboutique.ca).
UPDATE projects SET
  title = 'Nagye Boutique',
  thumbnail_alt = REPLACE(thumbnail_alt, 'Nagyique', 'Nagye'),
  overview_description = REPLACE(overview_description, 'Nagyique', 'Nagye'),
  overview_client = 'Nagye Boutique, through Senvon Studio'
WHERE TRIM(title) IN ('Nagyique Boutique', 'Nagye Boutique');

-- ── What stays on the portfolio ────────────────────────────────────────────
-- Unpublished, not deleted: each can be switched back on from /admin.
-- Royal Park is a prospective client, so it isn't shown.

UPDATE projects SET published = 0 WHERE TRIM(title) IN (
  'Scribble Notes', 'Royal Park Hotel Kumasi', 'Hivelabs', 'Lobab Kids Academy',
  'Home Sweet Home', 'Envoyer GH', 'Dear Akua', 'FlexDown', 'Pokebook'
);

-- ── Status ─────────────────────────────────────────────────────────────────

UPDATE projects SET status = 'shipped' WHERE status IS NULL OR status = '';
UPDATE projects SET status = 'shipped' WHERE TRIM(title) = 'Hear Am';
UPDATE projects SET status = 'building' WHERE TRIM(title) IN ('PriPri', 'Tinsdo', 'Mote');
UPDATE projects SET status = 'experiment' WHERE TRIM(title) = 'Wolevo';

-- ── Selected (featured) ────────────────────────────────────────────────────

UPDATE projects SET featured = 0;
UPDATE projects SET featured = 1 WHERE TRIM(title) IN
  ('Mote', 'Zook', 'Gally', 'Filla', 'Nagye Boutique', 'Senvon Studio');

-- ── Order ──────────────────────────────────────────────────────────────────
-- Most rows had sort_order 0: the admin never sent it, and each save reset it. That's fixed
-- in the API, so this order holds once the new Worker is deployed. Selected first.

UPDATE projects SET sort_order = CASE TRIM(title)
  WHEN 'Zook' THEN 1
  WHEN 'Mote' THEN 2
  WHEN 'Gally' THEN 3
  WHEN 'Filla' THEN 4
  WHEN 'Senvon Studio' THEN 5
  WHEN 'Nagye Boutique' THEN 6
  WHEN 'Tinsdo' THEN 7
  WHEN 'Hear Am' THEN 8
  WHEN 'Chale' THEN 9
  WHEN 'Wolevo' THEN 10
  WHEN 'Portfolio CMS' THEN 11
  WHEN 'PriPri' THEN 12
  WHEN 'Gullivers Travel Hotel' THEN 13
  WHEN 'Mummy''s Darl' THEN 14
  WHEN 'Purple Pay' THEN 15
  WHEN 'GESA KNUST' THEN 16
  WHEN 'Pro-Vid' THEN 17
  ELSE 90
END;

-- Production holds two Zook rows: the one edited in /admin, and an older seeded copy
-- ('zook-deploy-controller') that was always hidden. The title matches above publish both,
-- so hide the seeded copy again wherever the real one exists.
UPDATE projects SET published = 0, featured = 0, sort_order = 90
WHERE id = 'zook-deploy-controller'
  AND EXISTS (SELECT 1 FROM projects WHERE TRIM(title) = 'Zook' AND id <> 'zook-deploy-controller');

-- Correct live-site address for Nagye Boutique, and Wolevo's repository.
UPDATE projects SET links = '[{"label":"Live Site","url":"https://nagyeboutique.ca"}]'
WHERE TRIM(title) = 'Nagye Boutique';
UPDATE projects SET links = '[{"label":"GitHub","url":"https://github.com/oti-adjei/wolevo-mobile"}]'
WHERE TRIM(title) = 'Wolevo';
