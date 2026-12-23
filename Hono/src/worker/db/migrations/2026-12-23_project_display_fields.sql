-- Fields for the redesigned works page and project sheets.
--   featured      1 = shown in "Selected" at the top of /works, 0 = in the Index
--   status        'building' | 'shipped' | 'experiment' — what kind of work it is
--   icon_url      square app icon / logo, used in list rows and cards
--   accent_color  hex tint for the project's card and sheet header ('' = derive from category)
-- Apply with --local first, then --remote. Safe to run once; SQLite has no ADD COLUMN IF NOT EXISTS.
ALTER TABLE projects ADD COLUMN featured INTEGER DEFAULT 0;
ALTER TABLE projects ADD COLUMN status TEXT DEFAULT 'shipped';
ALTER TABLE projects ADD COLUMN icon_url TEXT;
ALTER TABLE projects ADD COLUMN accent_color TEXT;
