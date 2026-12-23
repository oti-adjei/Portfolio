-- 2026-12-23 — app icons for projects that showed a lettered tile, and Rayl.
-- Icons are 512px PNGs made from each project's own brand files and uploaded to R2.

UPDATE projects SET icon_url = 'https://img.hearvie.dev/projects/2026-12/hearam-icon-lv9bfsoh.png' WHERE TRIM(title) = 'Hear Am';
UPDATE projects SET icon_url = 'https://img.hearvie.dev/projects/2026-12/pripri-icon-iq6p0a1a.png' WHERE TRIM(title) = 'PriPri';
UPDATE projects SET icon_url = 'https://img.hearvie.dev/projects/2026-12/filla-icon-kh3i4hdo.png' WHERE TRIM(title) = 'Filla';
UPDATE projects SET icon_url = 'https://img.hearvie.dev/projects/2026-12/gullivers-icon-z88texfe.png' WHERE TRIM(title) = 'Gullivers Travel Hotel';
UPDATE projects SET icon_url = 'https://img.hearvie.dev/projects/2026-12/cms-icon-qqpif3oq.png' WHERE TRIM(title) = 'Portfolio CMS';

INSERT OR IGNORE INTO projects (id, title, category, year, thumbnail_url, thumbnail_alt, tags,
  overview_description, overview_client, overview_duration, overview_role,
  details_challenge, details_solution, details_results, gallery_images, links,
  featured, status, icon_url, accent_color, sort_order, published)
VALUES
('rayl', 'Rayl', 'TOOL', '2026',
  'https://img.hearvie.dev/projects/2026-12/rayl-landing-a9z4o70z.jpg', 'Rayl landing page',
  '["MCP","Apple Mail","macOS"]',
  'A local MCP server for Apple Mail. Your AI assistant can search and read the mail already on your Mac and save drafts in Mail, without rayl ever contacting a mail service.',
  'Personal project', '', 'Creator',
  'An AI assistant connected to Gmail made more API calls than expected, Google flagged the activity, and the account was locked. Apple Mail had already downloaded the messages that were needed.',
  'rayl reads that local copy instead. Searches go straight to the files on the Mac, so there is no mail API quota to burn through, and new messages are only ever saved as drafts for you to review and send.',
  '["Seven MCP tools: search, read, mailboxes, status, drafts, replies and attachments","No network requests: everything stays on the Mac","Drafts wait in Mail for you to review and send"]',
  '[]',
  '[{"label":"Website","url":"https://rayl.vercel.app"},{"label":"GitHub","url":"https://github.com/oti-adjei/rayl"}]',
  0, 'shipped', 'https://img.hearvie.dev/projects/2026-12/rayl-icon-nmmy2mdw.png', '', 9, 1);
