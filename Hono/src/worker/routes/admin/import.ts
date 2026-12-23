import { Hono } from "hono";
import { captureScreenshot, importFromUrl, parsePublicUrl, screenshotsEnabled } from "../../services/importer.js";

const adminImport = new Hono<{ Bindings: Env }>();

// GET /api/admin/import/status — lets the admin hide screenshot buttons until the token exists
adminImport.get("/status", (c) => c.json({ screenshots: screenshotsEnabled(c.env) }));

// POST /api/admin/import/preview — { url, screenshot?: boolean }
// Reads the site's title, description, share image and icon, copies the images into R2 and
// returns them. Nothing is saved to the database: the admin decides what to keep.
adminImport.post("/preview", async (c) => {
  const body = await c.req.json<{ url?: unknown; screenshot?: unknown }>().catch(() => ({}) as { url?: unknown; screenshot?: unknown });
  const url = parsePublicUrl(body.url);
  if (!url) return c.json({ error: "Enter a public http(s) address." }, 400);
  return c.json(await importFromUrl(c.env, url, body.screenshot !== false));
});

// POST /api/admin/import/screenshot — { url, device?: 'desktop' | 'mobile' }
adminImport.post("/screenshot", async (c) => {
  if (!screenshotsEnabled(c.env)) {
    return c.json({ error: "Screenshots are off until BROWSER_RUN_TOKEN is set." }, 503);
  }
  const body = await c.req.json<{ url?: unknown; device?: unknown }>().catch(() => ({}) as { url?: unknown; device?: unknown });
  const url = parsePublicUrl(body.url);
  if (!url) return c.json({ error: "Enter a public http(s) address." }, 400);
  try {
    const shot = await captureScreenshot(c.env, url.toString(), body.device === "mobile" ? "mobile" : "desktop");
    return c.json({ url: shot });
  } catch (err) {
    return c.json({ error: err instanceof Error ? err.message : "Screenshot failed." }, 502);
  }
});

export default adminImport;
