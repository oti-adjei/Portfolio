# Changelog

All notable changes to this project are documented here.
Entries are ordered newest first.

---

## 2026-12-23

### projects — app icons and Rayl

Hear Am, PriPri, Filla, Gullivers and Portfolio CMS now show their real icons instead of initials. Each is a 512px PNG made from the project's own brand files: cropped to the mark, Filla padded, Rayl's SVG favicon rendered to PNG. Rayl (a local MCP server for Apple Mail) is added as a shipped tool, with a landing-page screenshot as its cover. Script: `Hono/scripts/migrations/2026-12-23_icons_and_rayl.sql`, applied to production.

### works/alt — bento tiles peek like the phone cards; landing-page covers

Every Selected tile with an image now uses the phone card's treatment: tint, icon and name, and the screenshot rising from the bottom edge. Before, most tiles showed the image full-bleed. A landscape-only layout was tried and dropped; the varied shapes from the design canvas (big, tall column, tall, square, narrow, wide strip) are back, and screenshots in tiles three columns wide or less are cropped from the centre. The first project gets the big tile, so Selected is now ordered Mote, Gally, Filla, Senvon Studio, Nagye Boutique, Zook.

Zook, Mote, Gally and PriPri get covers captured from their landing pages (headless Chrome, 1440×900 @1.5x, uploaded to R2). PriPri's old images showed a different app; its gallery is cleared. Mote's tile is tinted to match its site. Script: `Hono/scripts/migrations/2026-12-23_landing_screenshots.sql`, applied to production.

### v1 — gated behind the admin login

`/v1/*` now opens only in a browser with an unexpired admin token (`public/router/V1Gate.tsx`); everyone else gets a short "this version is private" page, and the routes carry `noindex`. It's a curtain, not security: V1's code still ships in the public bundle and its content comes from the public API.

### projects — status, Selected, icons, and getting images in

**Data.** Projects gain `featured` (shown in Selected), `status` (`building` / `shipped` / `experiment`), `icon_url` and `accent_color`. Gallery images gain a `product` type next to `web` and `mobile`. Migration: `Hono/src/worker/db/migrations/2026-12-23_project_display_fields.sql`. The mappers now keep a gallery image's `type`; before, every admin save erased it.

**Bug fixed: order reset on save.** The admin never sent `sort_order`, and `PUT` wrote whatever arrived, so each save reset a project to 0. `PUT` now keeps the stored value for `featured`, `status`, `icon_url`, `accent_color`, `sort_order` and `published` when the body leaves them out.

**Import from URL** (`/api/admin/import`, `services/importer.ts`). Paste a live URL in the project editor to pull the title, description, share image and icon. Images are copied into R2 and SVG icons are rendered to PNG, since R2 uploads refuse SVG. Nothing applies until you tick it, and only empty fields are pre-ticked. Only public http(s) hosts are fetched.

**Screenshots** through Cloudflare Browser Run (REST, `BROWSER_RUN_TOKEN` secret + `CF_ACCOUNT_ID` var), desktop or phone. Inert without the token.

**Gallery.** Upload several images at once, mark each as website / phone / product, and capture screenshots straight into it. "Add image" no longer inserts a readdy.ai placeholder URL.

**Data script:** `Hono/scripts/migrations/2026-12-23_add_products_and_statuses.sql`:
- Adds Tinsdo, Gally, Filla, Chale, Mote and Hear Am.
- Fixes Zook: title, links, category TOOL.
- Links PriPri to its live site and strips stray `▎` from Wolevo.
- Renames Nagyique Boutique to Nagye Boutique (built through Senvon Studio).
- Unpublishes Scribble Notes, Royal Park (a prospective client), Hivelabs, Lobab, Home Sweet Home, Envoyer GH, Dear Akua, FlexDown and Pokebook. Nothing is deleted.
- Sets statuses, the Selected six (Zook, Mote, Gally, Filla, Senvon Studio, Nagye Boutique), and an explicit order.
- Applied to production on 2026-12-23. The first run also published an old hidden seed copy of Zook (`zook-deploy-controller`) because it shares the title; it was hidden again, and the script now guards against it. Nagye Boutique's link is corrected to nagyeboutique.ca and Wolevo links to its GitHub repo. The Worker with the import endpoints was deployed the same day.

### works — design D at /works/alt and /project/:id/alt

These are new pages alongside the current ones, which are unchanged. Code is in `frontend/src/pages/public/v2/alt/`.

**Works page:**
- Selected is a bento on desktop and tablet and cards on a phone.
- The Index can be viewed as a list or as cards. List rows open a centred fan of three previews on hover. Filters by status.
- Motion uses one ease-out and one spring curve, and all of it is off under `prefers-reduced-motion`.

**Project sheets:**
- One skeleton for every project: tinted hero, numbered details box, challenge / approach / outcome, gallery, next-project card, and a phone action bar.
- The visuals change by category: a browser frame for the web, a phone for mobile, a macOS window for desktop, and big lettering on dark for tools.
- GitHub stars load client-side and are cached for the session.
- Links use React Router's `viewTransition`.

### repo — pnpm replaces npm

Both `frontend/` and `Hono/` now use pnpm. The npm lockfiles were converted with `pnpm import`, so every dependency stays at the version npm had locked — no upgrades came with the switch. Both `package.json` files pin `"packageManager": "pnpm@12.4.1"` so Cloudflare Pages and Workers Builds install with the same pnpm. pnpm blocks dependency build scripts by default; each project's `pnpm-workspace.yaml` approves only what is needed (`esbuild`, and `workerd` in `Hono/`; `sharp` is denied, it ships prebuilt binaries). Commands in the README, CLAUDE.md, SETUP guides and scripts now read `pnpm run` / `pnpm exec`.

### frontend — lint errors cleared outside V1

`pnpm run lint` reported 31 errors. Every one outside the archived V1 pages is fixed; the 4 left are in V1 and stay as they are.

- **Contexts split from providers.** `AdminAuthContext`, `AdminContentContext` and `PublicContentContext` each exported a provider component next to a hook, which breaks Vite fast refresh. Providers moved to `*Provider.tsx`; the context files keep the context and hooks, so none of the ~60 `useContent`/`useAuth` imports changed.
- **Admin session read synchronously.** `AdminAuthProvider` read the stored token in an effect, which cost an extra render and a loading flash. It now reads localStorage in the initial state; `isLoading` is always `false` and stays in the shape because `ProtectedRoute` reads it.
- **Admin inbox counts could go stale.** `inboxTotals` was missing from the admin content context's memo dependencies, so a count change alone didn't reach the dashboard.
- **Library tab follows the URL hash only.** The tab was state mirrored from the hash in an effect; it is now derived from the hash directly.
- **Admin mobile menu** closes on navigation during render rather than in an effect.
- `any` in the home/about/contact editors' field updaters is now `unknown`; the `/experiment/project/:id` redirect component moved out of the router config.

---

## 2026-09-15

### admin — Project category is now free text, not a three-option select

The project edit form hardcoded category as a `<select>` with `web` / `mobile` / `desktop`. The `projects.category` column is plain `TEXT` and the public works page derives its filters from whatever categories exist on projects, so the select was the only place new categories were blocked. It is now a text input with a `<datalist>` of the categories already in use — typing a new value just works, picking an existing one keeps filters tidy. Also removes the `as any` on the tab switcher (last lint error in the file) by typing the tabs array against `activeTab`'s union.

---

## 2026-08-27

### admin — Two malformed rows made the whole admin show mock data

The projects seed migration wrote `gallery_images` as `{"images": []}`. Every other row stores that column as a JSON **array**. `rowToProject` parses the column straight into `gallery.images`, so those two rows produced an object where an array was expected, and `toProject`'s `.map` threw.

That throw happened inside `refresh()`'s `Promise.all`, so `setContent` never ran and the admin silently kept its initial state — the mock content bundled into the app. Every list and count in the admin showed mock data while looking completely normal: 16 projects, 8 posts, 4 notes. The inbox still showed real data, because it has its own loader, which made it look like the admin was working.

Three fixes, because the data was only the trigger:

- **The rows and the migration.** Both rows corrected to `[]`, and the migration now writes an array, with a comment explaining why the shape matters.
- **The mappers no longer trust the shape.** `gallery.images`, `tags` and `links` are `Array.isArray`-guarded. One malformed row must not be able to blank every list in the admin.
- **Refresh failures are visible.** The context has always exposed `error`, but nothing rendered it, so a failed refresh was completely silent — the admin just showed fallback content that looks like real content until you notice the numbers never change. The dashboard now shows an error notice when a refresh fails.

---

## 2026-08-27

### admin — Projects can be drafts, and saving one no longer publishes it

Projects had a `published` column and the public API already filtered on it, but nothing above the database knew: the `Project` type had no such field, the mappers dropped it, and the admin UI never sent it. Two consequences.

- **Saving a draft silently published it.** The PUT handler read `body.published !== false ? 1 : 0`, and the client never sent `published` — so `undefined !== false` resolved to "publish" on every save. The handler now preserves the stored value when the field is absent, and only changes it when a boolean is actually sent.
- **There was no way to make a draft.** `published` now flows through `Project`, `toProject`/`fromProject`, the projects list (draft badge, and a placeholder for projects with no image yet) and the editor (Publish/Unpublish, with the current state shown). New projects start as drafts, since publishing an empty project would put a blank card on the live site the moment it is created.

`toProject` defaults a missing `published` to `true`: the public API only ever returns published rows, so treating an absent flag as draft would make every project vanish from the public site.

Also removed a leftover from the original scaffold — new projects were seeded with a `readdy.ai` generated-image URL, hotlinking a third party on every project created. New projects now start with an empty thumbnail so `ImageField` prompts for a real upload.

### admin — Project categories normalised to upper case

The public works page builds its filter chips from the distinct category values and matches case-sensitively, so `mobile` and `MOBILE` rendered as two chips for the same category, each showing a subset. Live data had 16 rows upper-case and 2 lower-case. A data migration upper-cases existing rows, and the admin API now upper-cases on write so the split cannot reappear.

---

## 2026-08-26

### admin — Push notifications for contact, subscribers and sends

The admin now pushes to the owner's devices for three events: a contact submission, a newsletter subscribe, and a newsletter send finishing (`sent` or `failed`). That last one is the one that prevents a silent failure — a partial send previously sat unnoticed until the Issues list was next opened.

- **No dependency.** `services/push/crypto.ts` implements VAPID (RFC 8292) and payload encryption (RFC 8291) on WebCrypto directly. Node `web-push` libraries assume Node crypto and don't run on Workers. Two workerd quirks are commented where they bite: the ECDH peer key is `public` at runtime but typed `$public`, and `exportKey` returns `ArrayBuffer | JsonWebKey` so `"raw"` needs a cast.
- **Failures are contained.** `notify()` never throws and every trigger runs it through `waitUntil`. A contact submission returning 500 because a push service was down would be strictly worse than no notification. Verified by killing the push endpoint mid-test: submission still returned 200.
- **Dead endpoints are pruned, transient ones aren't.** 404/410 deletes the row; anything else leaves it. Otherwise one bad night at Apple would silently unsubscribe every device.
- **Service worker handles `push` and `notificationclick` only** — no `fetch` handler, no caching. Push needs a service worker; it doesn't need an offline strategy, and a stale precached admin shell is a genuinely bad failure with no address bar to recover from. Scoped to `/admin`, so the public site gets none.
- **Permission is requested on an explicit tap**, never automatically, and the card says so before you tap. iOS asks exactly once and a denial is only recoverable by deleting and re-adding the home-screen app.
- **Everything degrades to inert when unconfigured.** With no VAPID secrets the key endpoint reports `configured: false`, the card explains which secrets to set, and triggers no-op. Nothing errors.
- New: `push_subscriptions` table, `routes/admin/push.ts`, `NotificationsCard` on the dashboard, `npm run generate:vapid`, and the `VAPID_*` secrets. See `Hono/SETUP.md`.

Verified in workerd: encrypting with the shipped code and decrypting with an independent RFC 8291 implementation returns the exact plaintext; the VAPID signature verifies and carries an origin-only `aud`. Routes were exercised end to end — subscribe, re-subscribe (upserts rather than duplicating), test send, 410 pruning, and both public triggers firing well-formed requests.

Confirmed in production on 2026-08-27: with the secrets set and the migration applied, enabling notifications on a real iPhone and using **Send test** delivered through Apple's push service. The full chain works — VAPID accepted, payload decrypted on-device, service worker woken, notification shown.

The contact-submission trigger is confirmed in production too (2026-08-27): a real submission to the live contact form delivered a notification to the installed app. That is the full production path — public endpoint, `waitUntil`, VAPID, Apple's push service, service worker.

Still not verified: the campaign-finalization trigger, since exercising it would send live email through Resend to test addresses, and the newsletter-subscribe trigger, which has only run against a local fake push service.

---

### admin — Page editors were unusable on a phone

The install landed and the admin immediately turned out to be unusable on the device it was installed to. The page editors are built on a 12-column grid with no responsive prefix, so `grid-cols-12` stayed twelve columns at 390px — the section-nav sidebar rendered about 95px wide next to a squashed editor.

- `home`, `about`, `contact` — the shell becomes `grid-cols-1 lg:grid-cols-12`, with `lg:col-span-3` / `lg:col-span-9` and the section nav only sticky from `lg` up. Below `lg` the nav is a full-width card above the editor.
- Paired form fields (`grid-cols-2`, and `about`'s timeline `grid-cols-4`) become `grid-cols-1 sm:grid-cols-*`. The `col-span-3` field inside that timeline grid had to move in step, or it spans wrong once the parent stacks.
- `projects/edit` had the same unprefixed grids, plus a tab strip of `whitespace-nowrap` buttons that couldn't shrink and pushed the whole document wide. The strip is now `overflow-x-auto`, so it scrolls within itself instead of overflowing the page.

Verified at 390px by rendering each page in a 390px iframe (media queries resolve against the iframe viewport): single-column shells, all inner grids stacked, and `documentElement.scrollWidth` under the viewport on every page.

---

### admin — Installable to an iOS home screen

`/admin` can now be added to a phone home screen and opens standalone, without Safari's chrome. No App Store account or subscription involved — it is the web app, launched from an icon.

- **Admin-only app identity** — `useAdminInstallMeta` injects the manifest link, `apple-touch-icon`, and the Apple/Android web-app meta tags on mount, and removes them on unmount. They are deliberately *not* in `index.html`, which is shared with the public site: linking the manifest globally would make the public site installable under the admin's name, icon and `start_url`. Verified in-browser — the public pages carry none of the tags and keep their own title.
- **Manifest is a static file**, `public/admin-manifest.webmanifest`, not a Worker route. With `assets.not_found_handling: "single-page-application"` it is not obvious whether an unmatched `/admin/*` path reaches the Worker or the SPA fallback, and the manifest has no reason to be dynamic. It sits outside its own `scope` (`/admin`), which the spec permits.
- **Icons** — white GH monogram on `signal`, at 180 (Apple touch), 192, 512, and a 512 maskable padded into Android's safe circle. Generated from `gh-mono-white.svg`, whose wide lockup viewBox is cropped to its leading square to drop the wordmark.
- **Safe-area insets** — standalone mode has no browser chrome to absorb the notch and home indicator, so the sidebar, header and main content now pad by `env(safe-area-inset-*)`, and the viewport meta gains `viewport-fit=cover`. Status bar style is `default` rather than `black-translucent`, because the admin topbar is white and a translucent bar paints white status text over it.
- **Session raised to 30 days** (was 24h). A home-screen app that demands the password nearly every launch is not usable. There is no revocation list; rotate `JWT_SECRET` to invalidate every issued token.
- **Remixicon self-hosted** — was loaded from cdnjs, which meant a flaky connection blanked every icon in an icon-only sidebar. Also affects the public site. A small Vite plugin trims the `@font-face` src list to woff2, since Vite otherwise emits all five formats: `dist` went from 5.7MB to 1.4MB.

No service worker: the CMS needs the API for anything useful, and a stale precached shell is a worse problem than an offline page.

Confirmed on a real iPhone after deploy: runtime injection is read in time. Safari reads the manifest at Share → Add to Home Screen, long after React has mounted, so the injected tags are present when it looks. The icon is the monogram rather than a page screenshot, and the app launches standalone. The `index.html` fallback wasn't needed.

---

### backend/admin — Newsletter sending

Subscribers could sign up and get a confirmation email, but there was no way to actually send them anything. Now there is: compose an issue, pick posts/notes to include, and send.

- **Two new tables** — `newsletter_campaigns` (draft/sending/sent/failed) and `newsletter_deliveries` (one row per campaign×subscriber, so partial sends and retries are tracked per recipient, not just as a campaign-level count). `newsletter_subscribers` gains an `unsubscribe_token` column.
- **Send lifecycle** — `prepare` snapshots the subscribed list into delivery rows; `send-chunk` claims up to 100 pending rows at a time (a per-call `claim_id` so two concurrent calls can't grab the same rows) and sends one Resend batch per call; `retry-failed` requeues failed rows and any claim stranded for more than 15 minutes. A campaign whose rows are all accounted for finalizes to `sent` or `failed`; rows stuck mid-send are reported rather than silently counted as delivered.
- **Unsubscribe** — `GET`/`POST /api/newsletter/unsubscribe`, token-authenticated, no login, same response for a bad token as a good one. The `List-Unsubscribe` header carries a generic mailto rather than a per-recipient link, since Resend's batch API doesn't support per-entry headers and a shared header holding a real link would let anyone unsubscribe anyone.
- **CAN-SPAM** — sent email needs a postal address. `NEWSLETTER_POSTAL_ADDRESS` ships unset and the footer just omits the block until it's set; nothing currently stops a send without it.
- **Admin UI** — `/admin/newsletter` (Subscribers, Issues) and `/admin/newsletter/compose[/:id]`. Campaign state is page-level `useState`, not `AdminContentContext` — the contact-inbox bug below is exactly the failure mode that was avoided by keeping it out.
- **New env vars** — `SITE_URL`, `NEWSLETTER_POSTAL_ADDRESS`. See `Hono/SETUP.md`.

Before the first real send in production: apply both new migrations, backfill `unsubscribe_token` for existing subscribers, and set `NEWSLETTER_POSTAL_ADDRESS`.

---

## 2026-08-25

### admin — Contact inbox and newsletter list were always empty

Two bugs, either of which alone hid every submission.

- **`refresh()` clobbered the inbox.** It ended with a full `setContent({…, contactSubmissions: [], newsletterSubscribers: [] })`. Those two lists have their own loaders and refresh never fetched them, so the hardcoded `[]` raced the page's own fetch — and since refresh makes a dozen requests to the inbox's one, it reliably landed last and wiped the result. Now a functional update that carries both lists through.
- **The page fetched before the token existed.** `token` starts `null` and `AdminAuthContext` restores it from storage in an effect, but the inbox effect ran once on mount with `[]` deps. `fetchContactSubmissions()` threw "Not authenticated" into a floating promise and never retried. Both the inbox and newsletter pages now gate on `token` and re-run when it arrives.

Together these meant a real submission could land in D1 and never appear in the dashboard, and the "Recent messages" card on the dashboard was permanently empty.

---

### frontend — Gallery video, screenshot crops, project links

- **Gallery video** — `GalleryMedia` picks `<video>` or `<img>` by extension (case-insensitive; R2 preserves the uploaded filename's case). Plays once on first scroll into view, no loop, muted, skipped under `prefers-reduced-motion`. `object-contain` on ink rather than `object-cover`, since gallery videos are usually portrait screen recordings.
- **Screenshot crops** — project screenshots are taller than the 16/9 detail hero (0.68–0.73 against 0.5625), so centred cover-cropping was removing 17–23% of their height off the top and bottom. `object-top` keeps the site header, which is what identifies a screenshot.
- **Project links** — the admin had no links UI at all; `links: []` was initialised and never editable. Added a label/URL repeatable field to the Overview tab. Links render as pills with icon and prominence derived from the URL (`shared/links/linkMeta.ts`) — `.apk` and `/releases/download/` get a filled download button. No schema change.
- **Docs** — `CLAUDE.md` documents the admin UI kit, the upload endpoint and the `IMAGE_BUCKET` binding, and no longer claims the site uses Playfair Display and Instrument Serif; V2 has been Jost-only since June and `docs/design-system.md` had been contradicting it.

---

### images — R2 uploads, and 58MB out of the working tree

Adding an image used to mean committing the file, pushing, waiting for a Pages build, then pasting the path into admin. Now it uploads from the CMS and is live immediately.

- **`POST /api/admin/upload`** behind the existing JWT guard. Type detected from magic bytes, not the `Content-Type` header; SVG rejected (it can carry script and objects are served from a real domain); folder allowlisted; keys carry 8 random chars so no upload can overwrite another.
- **`IMAGE_BUCKET`** R2 binding, served from `img.hearvie.dev` — reads go browser → CDN → R2 and never invoke the Worker. Named `IMAGE_BUCKET` rather than `IMAGES` to avoid colliding with the Cloudflare Images binding.
- **`ImageField`** replaces `ImagePicker`: drag-and-drop, downscales to 1600px WebP in the browser (a 4MB screenshot uploads at ~300KB), keeps the URL text field as a fallback.
- **Migrated the existing library** — 59 files to R2, 144 hardcoded `/assets/` references rewritten, database paths rewritten via anchored `REPLACE`. Verified 41 API image URLs all return 200 before deleting anything. `frontend/public/assets` 58MB → 76K.
- **Fixed a silently broken OG image** — `hearvie.dev/assets/images/portfolio-home.png` has not existed since February; the SPA fallback answered it with `index.html` and a 200, so every link preview served HTML while looking healthy.
- **Documented repo size** in `README.md`: the clone is still ~83MB because git history holds the deleted blobs, including 35MB of legacy images deleted in February. Reducing it needs a history rewrite; deliberately not done.

Known gap: `projects/dear-akua/*` (3 images) has never existed in this repo, so those now 404 honestly instead of returning `index.html`.

---

## 2026-08-25 (earlier)

### frontend — Admin redesign on the V2 design system

Admin was stock template styling with a teal accent (185 references) that exists nowhere in the brand. Reskinned in four phases, one commit each.

- **Brand tokens** — `tailwind.config.ts` gains named colors: `signal` `#f75124`, `signal-purple`, `cream`, `cream-surface`, `ink`. Public V2 keeps its inline hex for now.
- **`components/admin/ui/` kit** — Button, Card, PageHeader, Field, Table, Badge, StatusBadge, EmptyState, Toolbar, Notice, Modal, Pagination, SaveBar, ImagePicker. `Field` owns label/id pairing, `aria-invalid` and `aria-describedby`.
- **AdminLayout** — white page, hairline rings, nav grouped under tracked eyebrows (Overview / Pages / Content / Inbox / Site chrome), orange active pill. Existing focus-trap and Escape logic untouched.
- **All 15 pages migrated.** Blog, notes and streams each had their own overlay with no Escape handling — all three now use the shared `Modal`. Status colors were re-implemented inline in three places; `StatusBadge` is now the single source.
- **Cleanups** — `ImageUpload` + `ImageUploader` merged into `ImagePicker` (behavior change: the old `ImageUploader` only committed a URL on "Apply", `ImagePicker` commits as you type). `FormInput`/`FormTextarea` deleted. Project list filtering moved from `useEffect`+`setState` to `useMemo`.
- **Fixed a mislabeled control** — home/about/contact's save button read "Changes Saved" while changes were unsaved. `SaveBar` says "Unsaved changes", then flashes "Saved".
- Admin is now zero `teal-*`. Remaining teal in the tree is all under `pages/public/v1`, which is archival.

### frontend — V2 home contact composer wired up

The contact section on the live home page was a mockup: the input had no handler, the seven chips had no `onClick`. Typing a message and pressing send did nothing, silently — while the API, the `contact_submissions` table and the admin inbox were all already working.

- **`v2/components/ContactComposer.tsx`** — two-step flow (`composing → details → sending → sent | error`). Message first, then name + email with the message echoed as a sent bubble. Posts via the existing `submitContact` with the honeypot field `contact.ts` asserts on.
- **429 handling** — the rate limiter throws `HTTPException`, whose body is plain text, so `fetchJson` cannot extract a message; without special-casing, users saw "Request failed (429)".
- **Chips split by kind** — `see my work`/`resume`/`linkedin` navigate (LinkedIn renders only when present in site content); the four question chips prefill the composer.
- **Avatar** — replaced an Unsplash stock photo of an unrelated person. Note `assets/me/portrait-alt.jpg` is misnamed: it is the GH logo mark, not a portrait.

### repo — Documentation

- **`README.md`** — replaced the stock Vite template readme with a real repo overview: layout, stack, two-terminal quick start, mock-mode escape hatch, V1/V2 URL policy, command reference, doc index.
- **`Hono/README.md`** — replaced the stock Cloudflare `vite-react-template` readme with backend-specific docs: worker layout, route map, `.dev.vars` table, hand-applied D1 migration workflow, deploy steps.
- **`CLAUDE.md`** — documented the admin SPA (`App.tsx` URL branch, `ProtectedRoute`, JWT), the `shared/api/mappers.ts` DTO boundary, lint/deploy/`cf-typegen` commands, the two separate SQL migration directories, and the absence of a test suite.

---

## 2026-06-26

### frontend — Favicon + mobile hero polish

- **Favicon** — replaced broken `/GH.jpeg` reference with a crisp square SVG of the GH mark (`public/favicon.svg`). Includes `prefers-color-scheme: dark` rule so the smile flips to white in dark-mode browser tabs while the green ring + H stay constant.
- **Mobile hero (V2 home)** — dropped `min-h-screen` on mobile (now content-sized; still `md:min-h-screen` on desktop). Portrait was `hidden md:block`; now stacks above the copy on mobile as a 320px masked strip, focal point `object-[50%_65%]`. Added `pt-10` breathing room between portrait and the "I'm Georgie" line. Desktop layout untouched.

### frontend — Design system

Cataloged the V2 visual language as a reusable reference.

- **`/design-system` route** — live, public-facing showcase under the V2 Shell with click-to-copy token chips, swatches, type specimens, motion demos, primitive examples, and pattern compositions. Not linked from main nav; direct URL only.
- **`docs/design-system.md`** — terse personal reference: full color tokens (brand + neutrals), Jost type scale, spacing/radii, motion classes, primitive snippets, voice & tone rules.
- Flagged that CLAUDE.md still mentions Playfair Display / Instrument Serif — these are V1 holdovers; V2 is Jost-only. Not changing CLAUDE.md in this pass.

### frontend — V2 content accuracy pass against CV

Aligned all hardcoded V2 strings on `home.tsx` and `press/page.tsx` with the real CV (`george-oti-adjei-cv.pdf`).

- **Identity** — name "George Oti-Adjei" (full name "George Heavenson K. Oti-Adjei" in long bio), Accra (Ghana), pronouns he/him
- **Email** — `george@hearvie.dev` (was placeholder `hello@georgie.com`)
- **Years / domains** — 4+ years across fintech, SaaS, e-commerce (was 6+/designer-flavoured)
- **Bios** — all three press kit lengths rewritten as Software Engineer (stack: Node.js, Go, Python, PHP/Laravel, Next.js, React, Flutter, RN, TypeScript, PostgreSQL, Hetzner, Cloudflare)
- **Timeline** — full 7-role CV timeline in press kit; top 3 in home Journey (MashHarder → Senvon Atelier → Suronntech) with "Earlier roles →" link to `/press#roles`
- **Resume PDF** — `frontend/public/assets/documents/george-oti-adjei-cv.pdf` wired to the home top-bar Resume button and the press kit Download CV button (was placeholder `#` and a stale `.docx`)
- **Press contacts** — added Website (hearvie.dev) and GitHub (github.com/oti-adjei); Twitter `@the_heavenson`, LinkedIn `linkedin.com/in/george-jrr`
- **Tools strip** on home swapped from designer icons to engineer icons

## 2026-06-23

### frontend + backend — V1/V2 versioning + asset restructure

V2 (formerly `/experiment`) promoted to root URLs and old root design archived at `/v1/*`. Asset tree reorganized. DB migration for renamed paths.

- **URL map**
  - V2 canonical: `/`, `/about`, `/works`, `/project/:id`, `/library`, `/press`, `/blog/:slug`, `/notes/:slug`
  - V1 archive: `/v1`, `/v1/about`, `/v1/works`, `/v1/project/:id`, `/v1/contact`, `/v1/streams`, `/v1/blog[/:slug]`, `/v1/notes[/:slug]`
  - V1 detail pages restored from git `e475719` so V1 keeps original Header + Footer + FloatingShapes look
  - `/experiment/*` URLs redirect to root V2 equivalents (preserve backlinks)
  - V1-only URLs (`/contact`, `/streams`, `/blog`, `/notes`) 404 by design — V2 has no separate routes for these (Library is the umbrella for blog/notes/streams; Contact is a `#contact` anchor on home)
- **File reorg** — `pages/public/v1/*`, `pages/public/v2/*`, shared section components in `components/shared/*`. V2-only components moved into `v2/components/`.
- **Nav** — V2 top pill: Work → `/#work`, About → `/#about`, **Library → `/library` (renamed from Journey)**, Contact → `/#contact`. Logo links to `/`.
- **Assets** — `public/assets/{brand,me,projects,documents}/` with kebab-case lowercase names. Loose root files (`GHlog.png`, `Gpic.webp`, `aboutme.JPG`, `GH.jpeg`, CV doc, `car4-min.webp`) moved into purpose-based subdirectories.
- **DB migration** — `Hono/scripts/migrations/2026-06-23_rename_asset_paths.sql` REPLACE()s old paths in `projects.thumbnail_url`, `projects.gallery_images`, `site_content.value`. Idempotent. Applied to local D1.
- **Docs** — CLAUDE.md rewritten to document the v1/v2/shared layout, version policy, and current `frontend/` + `Hono/` structure.

### frontend — Blog post + note detail redesign, scroll-aware nav pill

- Blog post (`blog/post/page.tsx`) and note (`notes/note/page.tsx`) detail pages rebuilt to use the `/experiment` Shell — hero with category/tags + big title + date + reading time, long-form article body with markdown-style rendering (## / ### headings, blockquotes, fenced code blocks, lists), bottom nav back to library + contact CTA. Note pages get a sticky TOC rail on wide screens.
- `Shell.tsx` and `/experiment/page.tsx` top bars: nav pill (rounded ring + bg) now only appears once `window.scrollY > 12`; at top the nav is flush/transparent and morphs in on scroll with a 300ms transition
- Seeded a long demo blog post (`flutter-vs-react-native`) and a long demo note (`postgres-indexing`) in `mocks/siteContent.ts` to stress-test the new long-form layout

### frontend — Press kit page at /experiment/press

- New page `pages/public/experiment/press/page.tsx` matching the /experiment Shell style (cream/white theme, sticky pill nav)
- Sections: hero with press contact + CV download, at-a-glance facts, three-length bios (short/medium/long) with copy-to-clipboard, headshot grid (downloadable), brand logos grid (SVG variants on appropriate backgrounds), current role & background timeline, contact card grid
- Copied brand SVGs from `dist/assets/SVG/` into `public/assets/SVG/` so they're servable
- Registered `/experiment/press` route in `public/router/config.tsx`

### frontend — Animated GH logo (GSAP intro loader, header mark, footer lockup)

- Added `GHLogoMark` and `GHLogoFull` React components — inlined SVG from `GH_Primary Logo.svg`, animated with GSAP
- Animation timeline (9Ts-style): G ring scales in with `back.out`, H verticals rise + stagger, H crossbar wipes in, smile drops with `bounce.out`, wordmark letters stagger in
- Added `PageLoader` — full-screen dark intro overlay that plays the full lockup once per session (gated by `sessionStorage`), then fades out
- Header (`pages/public/home/components/Header.tsx`) now uses `GHLogoMark` (dark variant, mark-only)
- Footer (`pages/public/home/components/Footer.tsx`) now uses `GHLogoFull` (light variant, full lockup) and animates on intersection (`threshold: 0.4`)
- Both components respect `prefers-reduced-motion` and skip the animation when set
- Wired `PageLoader` into `PublicApp` so it runs on first visit per session

---

## 2026-04-22

### backend + frontend — Add project links support

- Added `links` column (JSON array) to `projects` table in D1 schema
- Created migration `2026-04-22_add_project_links.sql` with ALTER TABLE and data population for existing projects
- Updated `ProjectRow`, `Project` type, and `rowToProject` mapper in backend types
- Updated admin POST/PUT routes to read and write `links` field
- Updated seed data with correct links for all projects that have live sites
- Frontend: added safe fallback (`project.links ?? []`) in ProjectOverview to handle API responses missing the field

---

## 2026-03-09

### frontend — Redesigned 404 Not Found page

- Replaced minimal placeholder with a polished page matching the portfolio design language
- Added FloatingShapes background, Reveal scroll animations, and brand color accents
- Includes giant 404 watermark, orange accent badge, two CTA buttons (Home / Works), and decorative brand dots
- Fully responsive (mobile-first with sm/lg breakpoints)

---

## 2026-02-25 (10)

### portfolio — Backend API docs/Postman + frontend `api|mock` source switch

**Repo maintenance**
- Moved changelog from `frontend/CHANGELOG.md` to root `CHANGELOG.md`

**Backend docs and testing assets** (`Hono/`)
- Added endpoint reference: `Hono/API_ENDPOINTS.md`
- Added Postman collection: `Hono/postman/portfolio-api.postman_collection.json`
- Added Postman environments:
  - `Hono/postman/portfolio-local.postman_environment.json`
  - `Hono/postman/portfolio-production.postman_environment.json`
- Added incremental D1 migration for contact/newsletter tables:
  - `Hono/src/worker/db/migrations/2026-02-25_contact_newsletter.sql`
- Added local worker env template:
  - `Hono/.dev.vars.example`

**Frontend data-source switching** (`frontend/`)
- Added runtime config module:
  - `frontend/src/shared/config/runtime.ts`
  - Supports `VITE_CONTENT_SOURCE=api|mock` with validation + dev warning
- Updated env contract:
  - `frontend/.env.example` now includes `VITE_CONTENT_SOURCE=api`
- Added setup guide:
  - `frontend/SETUP_DATA_SOURCE.md`

**Public app behavior changes**
- `frontend/src/public/contexts/PublicContentContext.tsx`
  - `mock` mode: loads from `src/mocks/siteContent.ts` only
  - `api` mode: strict API fetch with explicit error state
- Contact/newsletter UI components now respect mode:
  - `frontend/src/pages/public/contact/components/ContactForm.tsx`
  - `frontend/src/pages/public/home/components/ContactCTA.tsx`
  - In `mock` mode they no longer call backend endpoints

**Admin app behavior changes**
- `frontend/src/admin/contexts/AdminAuthContext.tsx`
  - `mock` mode login bypass with local mock token (24h expiry)
  - `api` mode login unchanged
- `frontend/src/admin/contexts/AdminContentContext.tsx`
  - `mock` mode uses in-memory CRUD/state updates for sections/projects/blog/notes/streams/newsletter/contact
  - `api` mode unchanged and strict

**Removed direct public mock imports (now context-driven)**
- `frontend/src/pages/public/contact/page.tsx`
- `frontend/src/pages/public/contact/components/ContactHero.tsx`
- `frontend/src/pages/public/contact/components/ContactInfo.tsx`
- `frontend/src/pages/public/about/components/AboutHero.tsx`
- `frontend/src/pages/public/about/components/BioSection.tsx`
- `frontend/src/pages/public/about/components/ExpertiseCards.tsx`
- `frontend/src/pages/public/about/components/JourneyTimeline.tsx`
- `frontend/src/pages/public/about/components/PhilosophySection.tsx`
- `frontend/src/pages/public/about/components/ConnectCTA.tsx`

**Validation**
- `frontend` builds successfully in both:
  - default/API mode (`npm run build`)
  - mock mode (`VITE_CONTENT_SOURCE=mock npm run build`)

---

## 2026-02-19 (9)

### vite-template — Streaming schedule, blog, and lesson notes

**New types** (`src/types/siteContent.ts`)
- Added `StreamsPage`, `StreamEvent`, `BlogPost`, `Note` interfaces
- Extended `SiteContent` with `streamsPage`, `streamEvents`, `blogPosts`, `notes`

**New mock data** (`src/mocks/siteContent.ts`)
- `streamsPage`: Twitch + TikTok usernames, title, subtitle
- `streamEvents`: 4 seed events (2 recurring: Tue Twitch 20:00, Thu TikTok 21:00; 2 one-offs)
- `blogPosts`: 5 posts — 2 external links, 3 on-site with full content (Flutter vs RN, Envoyer lessons, Golang 2025)
- `notes`: 4 lesson notes grouped by category (Database, Flutter, Backend, Tools)

**New homepage sections** (`src/pages/home/page.tsx`)
- `StreamSchedule` — compact 7-day week strip showing which days have streams, with platform icon + time; links to `/streams`
- `WritingSection` — degreat.co.uk-inspired editorial post list (5 recent posts, title + date row, no cards); "See all posts" link + pill links to `/notes` and `/streams`
- Both wrapped in existing `<Reveal>` animation, inserted between Stats and ContactCTA

**New pages**
- `src/pages/streams/page.tsx` — full schedule: month calendar + list toggle, platform filter, upcoming streams sidebar, stream platform links, event detail modal; adapted from lobab events page using portfolio brand colours
- `src/pages/blog/page.tsx` — all published posts with tags; external posts open in new tab
- `src/pages/blog/post/page.tsx` — individual on-site post renderer; redirects external-only posts to their URL
- `src/pages/notes/page.tsx` — notes grouped by category
- `src/pages/notes/note/page.tsx` — individual note with minimal `##` heading + inline code rendering

**Router** (`src/router/config.tsx`)
- Added lazy-loaded routes: `/streams`, `/blog`, `/blog/:slug`, `/notes`, `/notes/:slug`

**Content service** (`src/services/contentService.ts`)
- Bumped `CURRENT_VERSION` `1.0` → `1.1` to invalidate stale localStorage caches missing the new fields

---

## 2026-02-19 (8)

### vite-template — ContactCTA sizing fix + orange section labels

**`src/pages/home/components/ContactCTA.tsx`**
- `rounded-3xl` → `rounded-xl` (12px, matching legacy)
- h3 bottom margin `mb-6` → `mb-1` (legacy has 3px gap between heading and description)
- Description `text-xl mb-8` → `text-base sm:text-lg mb-6` (legacy uses ~1.1rem; `text-lg` = 18px is close)
- Email input `py-2 px-6` → `py-[12px] px-4` (matches legacy `padding: 12px 15px`)
- Submit button `py-4 px-8` → `py-[12px] px-10` (matches legacy `padding: 12px 40px`)

**`src/pages/home/components/WorksGallery.tsx`**
- Added orange "Portfolio" eyebrow label (`text-sm font-medium text-[#f75124]`) above the section h2, matching the legacy `.heading h3` pattern

**`src/pages/home/components/Services.tsx`**
- Added orange "Services" eyebrow label (`text-sm font-medium text-[#f75124]`) above the section h2, matching the legacy `.heading h3` pattern

---

## 2026-02-19 (7)

### vite-template — Project re-categorisation, Dear Akua, and Works pagination

**`src/mocks/siteContent.ts`**
- Re-categorised Home Sweet Home (id: 1) from `WEB` → `SAAS`
- Re-categorised FlexDown (id: 5) from `MOBILE` → `SAAS`
- Added Dear Akua (id: 13) as a `WEB` project — anonymous confession platform built with Node.js, Express, MongoDB; data ported from legacy `data/projects.json`

**`src/pages/home/components/WorksGallery.tsx`**
- Added `currentPage` state with `ITEMS_PER_PAGE = 9` constant
- `filteredWorks` is now sliced to the current page before rendering
- Category button click resets page to 1
- Pagination bar renders below the grid when `totalPages > 1`: prev/next arrow buttons + numbered page buttons; smooth-scrolls to `#works` section on page change

---

## 2026-02-19 (6)

### vite-template — Category-aware project gallery + new filter types

**`src/types/siteContent.ts`**
- Added optional `type?: 'web' | 'mobile'` field to `GalleryImage` — used to tag individual screenshots in SaaS project galleries

**`src/mocks/siteContent.ts`**
- Extended `worksPage.categories` to include `'SAAS'`, `'CLI'`, `'BACKEND'` alongside existing `WEB`, `MOBILE`, `DESKTOP`

**`src/pages/project/components/ProjectGallery.tsx`**
- Replaced single fixed landscape layout with three category-aware modes:
  - `landscape` (WEB / DESKTOP / CLI / BACKEND) — unchanged hero + 2-col grid behaviour
  - `portrait` (MOBILE) — centred flex grid of `160–180px` wide portrait frames with `9/19.5` aspect ratio; no stretched landscape hero
  - `mixed` (SAAS) — splits gallery images by `image.type`: web screenshots rendered in landscape layout under a "Web" heading, mobile screenshots in portrait layout under a "Mobile" heading; each sub-section is skipped if empty
- Extracted `LandscapeGallery` and `PortraitGallery` as local sub-components for reuse in mixed mode

---

## 2026-02-19 (5)

### vite-template — Floating shapes on About, Works, and Project pages

**`src/components/FloatingShapes.tsx`** *(new — shared)*
- Replaced the old About-only `about/components/FloatingShapes.tsx` (generic teal/pink/emerald blobs) with a shared component using brand colours: `#d9d1fa` (lavender), `#f75124` (orange), `#baebcd` (mint), `#faedce` (peach)
- 8 shapes: 4 circles, 2 diamonds (`rotate-45`), 2 rings (border-only) — crisp edges matching the Services section style
- `fixed inset-0 z-1 pointer-events-none` so shapes persist across the full page scroll
- Uses existing `animate-float-slow/medium/fast` Tailwind animations with staggered delays

**`src/pages/about/page.tsx`**
- Import updated from `./components/FloatingShapes` → `../../components/FloatingShapes`

**`src/pages/works/page.tsx`**
- Added `relative overflow-hidden` to wrapper div, `FloatingShapes` component, and `relative z-10` on `<main>`

**`src/pages/project/page.tsx`**
- Added `relative overflow-hidden` to wrapper div, `FloatingShapes` component, and `relative z-10` on `<main>`

**Result**: `npm run build` passes clean — 0 errors.

---

## 2026-02-19 (4)

### vite-template — Services section redesigned: 3-col minimal grid + floating shapes

**`src/mocks/siteContent.ts`**
- Updated `homePage.services.subtitle` to reflect engineering focus
- Replaced 6 placeholder service items (UI/UX Design, Design Systems, Prototyping…) with George's real services: Mobile Development, Web Development, Backend Engineering, Desktop Applications, DevOps & CI/CD, Technical Consulting

**`src/pages/home/components/Services.tsx`**
- Removed `circleColors` array, `group`/`group-hover:scale-90`/`hover:!scale-105` and card shadows
- Redesigned to 3-column grid (`sm:grid-cols-2 lg:grid-cols-3`) matching screenshot layout
- Icon container: `w-11 h-11 bg-gray-100 rounded-xl` (small gray square vs previous 65px circle)
- Added 6 floating geometric shapes in `z-0` layer using existing `animate-float-slow/medium/fast` Tailwind keyframes (already in `tailwind.config.ts`):
  - Large lavender circle (280px) — top-left, `animate-float-slow`
  - Orange diamond (100px, rotate-45) — top-right, `animate-float-medium` delay 2s
  - Mint ring (180px, border-only) — bottom-left, `animate-float-fast` delay 1s
  - Peach circle (140px) — bottom-right, `animate-float-slow` delay 3s
  - Small orange circle (70px) — mid-left, `animate-float-medium` delay 0.5s
  - Lavender diamond (90px, rotate-45) — mid-right, `animate-float-slow` delay 4s

**Result**: `npm run build` passes clean — 0 errors.

---

## 2026-02-19 (3)

### vite-template — Scroll reveal animations (matching legacy ScrollReveal)

**`src/components/Reveal.tsx`** *(new)*
- Lightweight scroll-reveal component using native `IntersectionObserver` — zero new dependencies
- Props: `origin` (`bottom` | `left` | `right` | `top`), `delay` (ms), `className` (forwarded to wrapper div)
- Fades in + translates when element enters viewport; fires once then unobserves

**`src/pages/home/components/Hero.tsx`**
- Left content: `<Reveal origin="left" delay={200}>` — matches legacy `.home-text { origin: left }`
- Right image: `<Reveal origin="right" delay={350}>` — matches legacy `.home-img { origin: right }`

**`src/pages/home/page.tsx`**
- All sections below Hero wrapped in `<Reveal origin="bottom">` — matches legacy `.about,.portfolio,.service,.cta` reveal
- Sections: AboutNew, SkillsOrbit, FeaturedWorks, Services, Stats, ContactCTA, Footer

**Result**: `npm run build` passes clean — 0 errors.

---

## 2026-02-19 (2)

### vite-template — Replace Ava Chen persona with George's real content

**`src/mocks/siteContent.ts`**
- Replaced all 4 `'Ava Chen'` references with `'George Oti-Adjei'`
- `footer.copyright`: updated year to 2026, name to George Oti-Adjei; replaced Readdy/Privacy/Terms links with real GitHub and LinkedIn links
- `homePage.hero`: badge → `'Mobile & Software Engineer'`; heading and subtitle updated to match George's actual profile
- `homePage.hero.socialIcons`: removed Twitter/Dribbble; updated GitHub → `github.com/oti-adjei`, LinkedIn → `linkedin.com/in/george-jrr`
- `homePage.about`: name, role, bio (3 paragraphs from CV), tools array → Flutter, React, Go, TypeScript, Node.js, Figma
- `homePage.stats`: years experience `8+` → `3+`; projects `50+` → `20+`; clients `30+` → `10+`
- `aboutPage.hero`: avatar switched from readdy.ai URL to `/Gpic.webp`; name, role, tagline updated
- `aboutPage.bio.paragraphs`: full rewrite from CV — Accra-based, 3+ years, real career context
- `aboutPage.expertise.items`: replaced Product Design/UX Research with Mobile Development, Web & Frontend, Backend Engineering, DevOps & Tooling
- `aboutPage.journey.timeline`: 5 fictional entries replaced with 6 real roles — MashHarder, Senvon Studio, Enyata Ghana, teamAlpha, ADB Ghana, Npontu Technologies
- `aboutPage.philosophy`: quote and label updated to engineering philosophy
- `contactPage.contactInfo.cards`: email → `jrgeorge991@gmail.com`, phone → `+233 50-005-2067`, location → `Accra, Ghana`
- `contactPage.contactInfo.socialLinks`: removed Twitter/Dribbble; real GitHub and LinkedIn URLs
- `contactPage.map`: embed and title updated to Accra, Ghana

**`src/pages/home/components/AboutNew.tsx`**
- `toolIcons` map updated: removed Sketch/Tailwind CSS; added Flutter and Go
- Removed stale linter-injected `className="bg-[a09dab]"` from bio paragraph

**Result**: `npm run build` passes clean — 0 errors.

---

## 2026-02-19

### vite-template — Replace all placeholder projects with George's real CV projects

**`src/mocks/siteContent.ts`**
- Replaced all 14 fictitious "Ava Chen" placeholder projects with 12 real projects from George's CV and legacy portfolio
- Projects ordered newest-first by ID (1–12) so `featuredWorks.projectIds` naturally displays them in reverse-chronological order
- Updated `featuredWorks.projectIds` from `[1..14]` to `[1..12]`

**Projects added:**

| ID | Title | Category | Year |
|---|---|---|---|
| 1 | Home Sweet Home | WEB | 2025 |
| 2 | PriPri | DESKTOP | 2025 |
| 3 | Scribble Notes | MOBILE | 2025 |
| 4 | Mummy's Darl | WEB | 2025 |
| 5 | FlexDown | MOBILE | 2023 (active 2025) |
| 6 | Envoyer GH | WEB | 2024 |
| 7 | Purple Pay | MOBILE | 2024 |
| 8 | Nagyique Boutique | WEB | 2024 |
| 9 | Pokebook | MOBILE | 2023 |
| 10 | Gullivers Travel Hotel | WEB | 2022 |
| 11 | GESA KNUST | MOBILE | 2022 |
| 12 | Pro-Vid | MOBILE | 2021 |

**`vite-template/public/assets/images/`**
- Copied legacy project images into vite-template/public for Vite serving
- Real screenshots: envoyer/, gesa/, flexdown/, gullivers/
- Generic placeholders (to be replaced with real screenshots): projects/ folder with per-project named files

**`src/pages/home/components/ContactCTA.tsx`**
- Removed unused `Link` import (pre-existing TS6133 error blocking build)

---

## 2026-02-18 (9)

### vite-template — Section heading alignment matches legacy pattern

**`src/pages/home/components/FeaturedWorks.tsx`**
- Heading block changed from `text-center` to `text-right`, matching legacy `portfolio .heading { text-align: right }`
- Subtitle `<p>` switched from `mx-auto` to `ml-auto` to keep it right-anchored

**`src/pages/home/components/Services.tsx`**
- Heading block changed from `text-center` to `text-left`, matching legacy `service .heading { text-align: left }`
- Removed `mx-auto` from subtitle `<p>`

Stats (`text-center`) and ContactCTA remain unchanged — they already match the legacy pattern.

---

## 2026-02-18 (8)

### vite-template — Services section redesigned to match legacy style

**`src/pages/home/components/Services.tsx`**
- Removed gradient card backgrounds and per-icon `colorMap`
- Cards are now white with the legacy box-shadow (`18px 0px 87px 0px rgb(10 15 70 / 7%)`) and `border-radius` 12px
- Circle icon container (65×65, `border-radius: 50%`) cycles through the 4 legacy colours: `#f75124` → `#baebcd` → `#d9d1fa` → `#faedce`
- Hover effect: hovered card scales to `1.05`, all others shrink to `0.9` via `group-hover:scale-90 hover:!scale-105` on a `group` grid wrapper — matching legacy `.row:hover / .row:not(:hover)` behaviour
- Layout switched to 2-column grid (`sm:grid-cols-2`) matching legacy `minmax(430px, auto)` proportions

---

## 2026-02-18 (7)

### vite-template — About section tool icons: legacy circle backgrounds

**`src/pages/home/components/AboutNew.tsx`**
- Replaced flat `bg-gray-50 rounded-lg` icon containers with `rounded-full` circles
- Cycles through the 4 legacy background colours (`#f75124`, `#baebcd`, `#d9d1fa`, `#faedce`) by index
- Removed per-icon text colours; icons now render as `text-gray-800` for contrast on all backgrounds
- Added `hover:-translate-y-1.5` lift transition to match legacy `.skill-item:hover` behaviour

---

## 2026-02-18 (6)

### vite-template — Fix header and footer logo not rendering

**`src/types/siteContent.ts`**
- Added optional `imageUrl?: string` to `Navigation.logo` and `Footer.logo` types

**`src/mocks/siteContent.ts`**
- Fixed both logo entries: `url` corrected to `'/'` (was accidentally set to the image path), `imageUrl` set to `'/GHlog.png'`, `text` set to `'GH'` as fallback alt text

**`src/pages/home/components/Header.tsx`**
- Logo link now renders `<img>` when `imageUrl` is present, falls back to bold text span

**`src/pages/home/components/Footer.tsx`**
- Logo link now renders `<img>` when `imageUrl` is present (with `brightness-0 invert` for white-on-dark display), falls back to text

---

## 2026-02-18 (5)

### vite-template — FeaturedWorks hover overlay + consistent card heights

**`src/pages/home/components/FeaturedWorks.tsx`**

Hover overlay (matching legacy `.layer:hover` behaviour):
- Removed the category pill badge at bottom-right
- Added an absolutely positioned overlay div (`opacity-0 → opacity-100` on group-hover, `duration-[400ms]`)
- Overlay background: `bg-gradient-to-b from-black/50 to-[#191919]` (matching legacy)
- Project title (`h3`) and category (`p`) slide up via `translate-y-4 → translate-y-0` with `opacity-0 → opacity-100` on hover; category has `delay-75` for stagger
- `Link` now wraps the whole card (was a nested child) so the entire card is clickable

Card height fix (mobile projects no longer shorter than desktop):
- Desktop layout wrappers: explicit `h-[480px]` on both `col-span-2` and `col-span-1` divs — forces same row height regardless of content
- Mobile grid wrappers: `h-[280px] sm:h-[350px]` wrapper divs around each card
- `ProjectCard` now uses `h-full` to fill whatever height the wrapper sets
- Desktop images: `w-full h-full object-cover` (fills card, crops if needed)
- Mobile images: `h-full w-auto max-w-[90%] object-contain` (full height, portrait preserved)

Also aligned "See More" button to legacy orange: `bg-[#f75023] hover:bg-[#e0431a]`

---

## 2026-02-18 (4)

### vite-template — Use legacy hero image

- Copied `assets/images/Gpic.webp` → `vite-template/public/Gpic.webp` (served at `/Gpic.webp`)
- Updated `src/mocks/siteContent.ts` `hero.image.url` from readdy.ai placeholder to `/Gpic.webp`

---

## 2026-02-18 (3)

### vite-template — Switch font to Jost (legacy font)

- `src/index.css` — replaced Playfair Display Google Fonts import with Jost (weights 100–900); updated `@layer base` to apply `Jost, sans-serif` globally via `*` selector
- `tailwind.config.ts` — replaced `fontFamily.serif` (Playfair Display) with `fontFamily.sans` (Jost) so Tailwind's `font-sans` utility and defaults all use Jost

---

## 2026-02-18 (2)

### vite-template — Migrate legacy visual style to Stats, ContactCTA, Footer

**Stats.tsx** (`src/pages/home/components/Stats.tsx`)
- Replaced vibrant gradient card backgrounds with solid pastel colours matching the legacy site: mint `#baebcd`, lavender `#D9D1FA`, peach `#faedce`
- Switched text from white to dark (`text-gray-900 / text-gray-800 / text-gray-600`) for legibility on pastels
- Removed icon circles (white backdrop circle + Remixicon icon) — legacy design has no icons
- Replaced `shadow-lg / hover:shadow-2xl` with the soft legacy shadow: `shadow-[18px_0px_87px_0px_rgb(10_15_70/7%)]`
- Changed card border-radius from `rounded-3xl` to `rounded-xl` (12 px, matching legacy)
- Removed unused `iconMap` constant

**ContactCTA.tsx** (`src/pages/home/components/ContactCTA.tsx`)
- Replaced purple→pink→orange gradient background with solid `#8067f0` (exact legacy purple)
- Removed the absolute-positioned gradient overlay div (no longer needed)
- Changed submit button from `bg-orange-500` to `bg-[#f75023]` / `hover:bg-[#e0431a]` (exact legacy orange)

**Footer.tsx** (`src/pages/home/components/Footer.tsx`)
- Changed layout from `flex-row justify-between` (logo left, links right) to centred `flex-col items-center`
- Added `tracking-wide` to copyright text (matching legacy `letter-spacing: 1px`)
- Simplified link rendering (removed shared `commonProps` spread pattern)

**Result**: `npm run build` passes clean — 0 errors.

---

## 2026-02-18

### vite-template — Port & cleanup (AI slop removal)

**Dependencies installed**
- `react-router-dom` — routing
- `tailwindcss@^3`, `postcss`, `autoprefixer` — styling

**Scaffolding fixed**
- `vite.config.ts` — replaced Readdy.ai boilerplate; added `@` path alias, removed `unplugin-auto-import`, `__BASE_PATH__` define, and Readdy preview scripts
- `tailwind.config.ts` — created; Playfair Display font, custom float/pulse animations
- `postcss.config.ts` — created
- `index.html` — added Remixicon CDN, title "Ava Chen — Portfolio"; removed Font Awesome CDN and `/preview-inject/index.ts` script
- `src/index.css` — replaced Vite default with Tailwind directives + Google Fonts import
- `src/App.tsx` — replaced boilerplate with `BrowserRouter` + `AuthProvider` + `ContentProvider` + `Suspense`
- `src/router/index.ts` — removed `window.REACT_APP_NAVIGATE` global hack; simplified to `useRoutes`
- `src/App.css` — deleted (Tailwind replaces it)

**TypeScript fixes**
- Applied `import type` to all type-only imports across 8 files (`verbatimModuleSyntax` compliance)
- `src/types/siteContent.ts` — completely rewritten to match actual mock data and component usage:
  - `thumbnail`: `{ url, alt }` (was bare string in some AI iterations)
  - `gallery`: `{ images: GalleryImage[] }` (was flat array)
  - `ctaButton` / `secondaryButton`: `{ label, url }` throughout
  - `MenuItem` / `FooterLink`: use `url` not `href`/`link`
  - `ContactInfoSection`: removed stray `id` field; `availability` is `{ status, label }`
  - `ContactFormSection`: `submitButton: { label, loadingLabel }`, `messages: { success, error }`
  - `AboutHeroSection`: `avatar: { url, alt }`, `tagline`
  - `JourneySection` / `ExpertiseSection`: use `sectionTitle`
  - `ContactHeroSection`: `headingLines: string[]`
  - `Project.id`: `string | number`

**Admin page bug fixes**
- `admin/footer` — `href` → `url` in `FooterLink`
- `admin/navigation` — `href` → `url` in `MenuItem`
- `admin/about` — `avatar.url` for ImageUploader; `sectionTitle` field names
- `admin/contact` — `submitButton.label`, `messages.success/error`, `card.label`, nullable `link`, `availability.status`
- `admin/works` — removed invalid `title` prop from `AdminLayout`
- `admin/projects/edit` — `thumbnail` initialised as `{ url, alt }`; `gallery` initialised as `{ images: [] }`; all gallery helpers updated to operate on `gallery.images`; removed invalid `helpText` prop from `ImageUpload`
- `admin/projects` — `gallery.images.length`; `String(project.id)` for URL param; simplified thumbnail img to `.url`/`.alt`

**Component fixes**
- `FeaturedWorks.tsx` — `DisplayProject.id`: `number` → `string | number`
- `Stats.tsx` — `Record<string, string>` type on `colorMap` / `iconMap`
- `AdminLayout.tsx` — removed unused duplicate `menuItems` variable
- `mocks/siteContent.ts` — removed stray `id: 'contact-info'`

**Result**: `npm run build` passes clean — 105 modules, 0 errors, 0 warnings.

---

## 2024 and earlier — Legacy static site

See git log for earlier commits to the root static site (`index.html`, `css/`, `js/`, `pages/`).
