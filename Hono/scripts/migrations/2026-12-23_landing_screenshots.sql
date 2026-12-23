-- 2026-12-23 — landing-page screenshots (1440×900 @1.5x, captured with headless Chrome) as the
-- cover image for Zook, Mote, Gally and PriPri.
-- PriPri's old images were of a different app (a blood-donation mockup), so its gallery is
-- cleared; those R2 objects are left in place, as with every swapped image.

UPDATE projects SET thumbnail_url = 'https://img.hearvie.dev/projects/2026-12/zook-landing-5f7s5iqm.jpg', thumbnail_alt = 'Zook landing page'
WHERE TRIM(title) = 'Zook';
UPDATE projects SET thumbnail_url = 'https://img.hearvie.dev/projects/2026-12/mote-landing-2ptey3nz.jpg', thumbnail_alt = 'Mote landing page'
WHERE TRIM(title) = 'Mote';
UPDATE projects SET thumbnail_url = 'https://img.hearvie.dev/projects/2026-12/gally-landing-bld2weq1.jpg', thumbnail_alt = 'Gally landing page'
WHERE TRIM(title) = 'Gally';
UPDATE projects SET thumbnail_url = 'https://img.hearvie.dev/projects/2026-12/pripri-landing-ygnj29ha.jpg', thumbnail_alt = 'PriPri landing page', gallery_images = '[]'
WHERE TRIM(title) = 'PriPri';

-- Selected order decides bento size: the first tile is the largest, so lead with the most
-- visual products and give the CLI tool a smaller tile.
UPDATE projects SET sort_order = CASE TRIM(title) WHEN 'Mote' THEN 1 WHEN 'Gally' THEN 2 WHEN 'Filla' THEN 3 WHEN 'Senvon Studio' THEN 4 WHEN 'Nagye Boutique' THEN 5 WHEN 'Zook' THEN 6 ELSE sort_order END WHERE published = 1;

-- Mote's tile tint, matched to its pink landing page (tools default to dark).
UPDATE projects SET accent_color = '#F6E9EC' WHERE TRIM(title) = 'Mote';
