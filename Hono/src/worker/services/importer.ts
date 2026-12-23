/**
 * "Import from URL" for the projects admin: read a live site's own metadata (title,
 * description, share image, icon), copy its images into R2, and optionally capture a
 * screenshot through Cloudflare Browser Run.
 *
 * Everything here is best-effort. A site with no share image or an unreachable icon still
 * produces a preview; what couldn't be fetched is reported in `warnings`, never thrown.
 */
import { MAX_UPLOAD_BYTES, putImage, sniffImageType } from "./uploads.js";

const PAGE_BYTES = 2 * 1024 * 1024;
const FETCH_TIMEOUT_MS = 10_000;
const UA = "Mozilla/5.0 (compatible; PortfolioImporter/1.0)";

export interface SiteMeta {
  title: string;
  description: string;
  siteName: string;
  image: string;
  icons: { href: string; rel: string; sizes: number; type: string }[];
}

export interface ImportPreview {
  url: string;
  title: string;
  description: string;
  siteName: string;
  thumbnailUrl: string;
  iconUrl: string;
  screenshotUrl: string;
  warnings: string[];
}

/**
 * Only public http(s) hosts. The endpoint is admin-only, but this still keeps an import from
 * being pointed at loopback or private addresses.
 */
export function parsePublicUrl(raw: unknown): URL | null {
  if (typeof raw !== "string") return null;
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(raw.trim()) ? raw.trim() : `https://${raw.trim()}`);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  const host = url.hostname.toLowerCase();
  if (!host.includes(".") || host === "localhost" || /\.(local|internal|localhost)$/.test(host)) return null;
  if (host.startsWith("[")) return null; // IPv6 literal
  const v4 = host.match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
  if (v4) {
    const [a, b] = [Number(v4[1]), Number(v4[2])];
    if (a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)) {
      return null;
    }
  }
  return url;
}

function attrs(tag: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of tag.matchAll(/([a-zA-Z:-]+)\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
    out[m[1].toLowerCase()] = decodeEntities(m[3] ?? m[4] ?? m[5] ?? "");
  }
  return out;
}

function decodeEntities(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0*39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&nbsp;/g, " ")
    .trim();
}

/** Pure: pull the metadata a project needs out of a page's HTML. */
export function extractMeta(html: string, base: URL): SiteMeta {
  const head = html.slice(0, 300_000);
  const meta: Record<string, string> = {};
  for (const m of head.matchAll(/<meta\b[^>]*>/gi)) {
    const a = attrs(m[0]);
    const key = (a.property ?? a.name ?? "").toLowerCase();
    if (key && a.content && !(key in meta)) meta[key] = a.content;
  }
  const abs = (href: string) => {
    try {
      return new URL(href, base).toString();
    } catch {
      return "";
    }
  };
  const icons: SiteMeta["icons"] = [];
  for (const m of head.matchAll(/<link\b[^>]*>/gi)) {
    const a = attrs(m[0]);
    const rel = (a.rel ?? "").toLowerCase();
    if (!rel.includes("icon") || !a.href) continue;
    const href = abs(a.href);
    if (!href) continue;
    const sizes = Math.max(0, ...((a.sizes ?? "").match(/\d+/g) ?? []).map(Number));
    icons.push({ href, rel, sizes, type: (a.type ?? "").toLowerCase() });
  }
  const titleTag = head.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "";
  return {
    title: meta["og:title"] ?? meta["twitter:title"] ?? decodeEntities(titleTag),
    description: meta["og:description"] ?? meta["description"] ?? meta["twitter:description"] ?? "",
    siteName: meta["og:site_name"] ?? meta["application-name"] ?? "",
    image: abs(meta["og:image"] ?? meta["og:image:url"] ?? meta["twitter:image"] ?? ""),
    icons,
  };
}

const isSvg = (icon: SiteMeta["icons"][number]) =>
  icon.type.includes("svg") || /\.svg(\?|#|$)/i.test(icon.href);

/** Best first: apple-touch-icon, then the largest raster icon, then SVG (needs rendering). */
export function rankIcons(icons: SiteMeta["icons"]): SiteMeta["icons"] {
  const score = (i: SiteMeta["icons"][number]) =>
    (i.rel.includes("apple-touch-icon") ? 10_000 : 0) + (isSvg(i) ? -5_000 : 0) + i.sizes;
  return [...icons].sort((a, b) => score(b) - score(a));
}

async function fetchLimited(url: string, maxBytes: number, accept: string) {
  const res = await fetch(url, {
    headers: { "user-agent": UA, accept },
    redirect: "follow",
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw new Error("too large");
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    bytes.set(c, offset);
    offset += c.byteLength;
  }
  return { bytes, contentType: res.headers.get("content-type") ?? "", finalUrl: res.url || url };
}

/** Download an image and store it if it is PNG/JPEG/WebP. Returns '' (with a reason) otherwise. */
async function copyImage(env: Env, src: string, name: string): Promise<{ url: string; reason?: string }> {
  try {
    const { bytes } = await fetchLimited(src, MAX_UPLOAD_BYTES, "image/*");
    const mime = sniffImageType(bytes);
    if (!mime) return { url: "", reason: "not a PNG, JPEG or WebP" };
    return { url: await putImage(env, bytes, mime, "projects", name) };
  } catch (err) {
    return { url: "", reason: err instanceof Error ? err.message : "failed" };
  }
}

export function screenshotsEnabled(env: Env): boolean {
  return Boolean(env.BROWSER_RUN_TOKEN && env.CF_ACCOUNT_ID);
}

interface ShotOptions {
  url?: string;
  html?: string;
  width: number;
  height: number;
  scale?: number;
  transparent?: boolean;
}

/** Cloudflare Browser Run quick action. Returns the image bytes, or throws with the API's reason. */
async function browserScreenshot(env: Env, opts: ShotOptions): Promise<Uint8Array> {
  const body = {
    ...(opts.url ? { url: opts.url } : { html: opts.html }),
    viewport: { width: opts.width, height: opts.height, deviceScaleFactor: opts.scale ?? 1 },
    screenshotOptions: opts.transparent ? { omitBackground: true } : { type: "jpeg", quality: 82 },
    gotoOptions: { waitUntil: "networkidle2", timeout: 30_000 },
  };
  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${env.CF_ACCOUNT_ID}/browser-run/screenshot`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { authorization: `Bearer ${env.BROWSER_RUN_TOKEN}`, "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    if (res.status === 429) throw new Error("Daily screenshot allowance used up (resets at midnight UTC).");
    throw new Error(`Screenshot service returned ${res.status}${detail ? `: ${detail.slice(0, 160)}` : ""}`);
  }
  return new Uint8Array(await res.arrayBuffer());
}

/** Capture a live page. `device` picks a desktop (1440×900) or phone (390×844 @2x) viewport. */
export async function captureScreenshot(env: Env, url: string, device: "desktop" | "mobile"): Promise<string> {
  const viewport =
    device === "mobile" ? { width: 390, height: 844, scale: 2 } : { width: 1440, height: 900, scale: 1 };
  const bytes = await browserScreenshot(env, { url, ...viewport });
  const mime = sniffImageType(bytes);
  if (!mime) throw new Error("The screenshot service returned something that isn't an image.");
  return putImage(env, bytes, mime, "projects", `${new URL(url).hostname}-${device}`);
}

/** SVG icons can't be stored (R2 rejects SVG on purpose), so render one to a 256px PNG. */
async function renderSvgIcon(env: Env, src: string, name: string): Promise<string> {
  const safe = src.replace(/"/g, "%22");
  const html = `<!doctype html><html><body style="margin:0;background:transparent"><img src="${safe}" style="display:block;width:256px;height:256px;object-fit:contain"></body></html>`;
  const bytes = await browserScreenshot(env, { html, width: 256, height: 256, transparent: true });
  const mime = sniffImageType(bytes);
  if (!mime) throw new Error("render failed");
  return putImage(env, bytes, mime, "projects", name);
}

export async function importFromUrl(env: Env, url: URL, withScreenshot: boolean): Promise<ImportPreview> {
  const warnings: string[] = [];
  const host = url.hostname.replace(/^www\./, "");
  const out: ImportPreview = {
    url: url.toString(), title: "", description: "", siteName: "",
    thumbnailUrl: "", iconUrl: "", screenshotUrl: "", warnings,
  };

  let meta: SiteMeta | null = null;
  try {
    const page = await fetchLimited(url.toString(), PAGE_BYTES, "text/html");
    meta = extractMeta(new TextDecoder().decode(page.bytes), new URL(page.finalUrl));
  } catch (err) {
    warnings.push(`Couldn't read the page (${err instanceof Error ? err.message : "failed"}).`);
  }

  if (meta) {
    out.title = meta.title;
    out.description = meta.description;
    out.siteName = meta.siteName;

    if (meta.image) {
      const copied = await copyImage(env, meta.image, `${host}-share`);
      out.thumbnailUrl = copied.url;
      if (!copied.url) warnings.push(`Share image skipped (${copied.reason}).`);
    } else {
      warnings.push("The site has no share image (og:image).");
    }

    for (const icon of rankIcons(meta.icons)) {
      if (isSvg(icon)) {
        if (!screenshotsEnabled(env)) {
          warnings.push("The site's icon is an SVG; add the screenshot token to convert it automatically.");
          break;
        }
        try {
          out.iconUrl = await renderSvgIcon(env, icon.href, `${host}-icon`);
          break;
        } catch {
          continue;
        }
      }
      const copied = await copyImage(env, icon.href, `${host}-icon`);
      if (copied.url) {
        out.iconUrl = copied.url;
        break;
      }
    }
    if (!out.iconUrl && meta.icons.length === 0) warnings.push("The site has no icon.");
  }

  if (withScreenshot) {
    if (!screenshotsEnabled(env)) {
      warnings.push("Screenshots are off until BROWSER_RUN_TOKEN is set.");
    } else {
      try {
        out.screenshotUrl = await captureScreenshot(env, url.toString(), "desktop");
      } catch (err) {
        warnings.push(err instanceof Error ? err.message : "Screenshot failed.");
      }
    }
  }

  return out;
}
