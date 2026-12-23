/**
 * How a project *looks* on the alt works page and sheet, derived from its data so nothing
 * here needs entering by hand: tints, icon tiles, which sheet variant to use, cover choice.
 */
import type { GalleryImage, Project, ProjectStatus } from '@/types/siteContent';

export type SheetKind = 'web' | 'mobile' | 'desktop' | 'tool';

const CATEGORY_KIND: Record<string, SheetKind> = {
  MOBILE: 'mobile',
  DESKTOP: 'desktop',
  TOOL: 'tool',
};

export function sheetKind(p: Project): SheetKind {
  return CATEGORY_KIND[(p.category ?? '').toUpperCase()] ?? 'web';
}

const KIND_LABEL: Record<string, string> = {
  WEB: 'Website',
  SAAS: 'Web app',
  MOBILE: 'Mobile app',
  DESKTOP: 'Desktop app',
  TOOL: 'Tool',
};

export function kindLabel(p: Project): string {
  const c = (p.category ?? '').toUpperCase();
  return KIND_LABEL[c] ?? (c ? c.charAt(0) + c.slice(1).toLowerCase() : 'Project');
}

/** Short label for rows and chips: "Web", "SaaS", "Mobile". */
export function shortKind(p: Project): string {
  const c = (p.category ?? '').toUpperCase();
  if (c === 'SAAS') return 'SaaS';
  return c ? c.charAt(0) + c.slice(1).toLowerCase() : '';
}

const CATEGORY_TINT: Record<string, string> = {
  WEB: '#E5EAE3',
  SAAS: '#EEE8DE',
  MOBILE: '#E3E7EF',
  DESKTOP: '#EAE5EC',
  TOOL: '#02231C',
};

export function tint(p: Project): string {
  return p.accentColor || CATEGORY_TINT[(p.category ?? '').toUpperCase()] || CATEGORY_TINT.WEB;
}

/** True when white text reads better than ink on this background. */
export function isDark(hex: string): boolean {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return false;
  const n = parseInt(m[1], 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.25;
}

/** Lettered tile when there is no icon: "Senvon Studio" → "SS", "Zook" → "Zo". */
export function initials(title: string): string {
  const words = title.trim().split(/\s+/).filter(Boolean);
  if (words.length > 1) return (words[0][0] + words[1][0]).toUpperCase();
  const w = words[0] ?? '?';
  return w.charAt(0).toUpperCase() + w.charAt(1).toLowerCase();
}

/** Lettered-tile colours by category, matching the design canvas. */
export function letterTile(p: Project): { bg: string; fg: string; ring: boolean } {
  switch ((p.category ?? '').toUpperCase()) {
    case 'MOBILE':
      return { bg: '#02231C', fg: '#F6F5F1', ring: false };
    case 'SAAS':
      return { bg: '#FFFFFF', fg: '#02231C', ring: true };
    case 'DESKTOP':
      return { bg: '#DCE3DF', fg: '#02231C', ring: false };
    case 'TOOL':
      return { bg: '#02231C', fg: '#f75124', ring: false };
    default:
      return { bg: '#E3E8E1', fg: '#02231C', ring: false };
  }
}

export const STATUS_LABEL: Record<ProjectStatus, string> = {
  building: 'Building',
  shipped: 'Shipped',
  experiment: 'Experiment',
};

export const statusOf = (p: Project): ProjectStatus => p.status ?? 'shipped';

/** Every image a project has, thumbnail first, without duplicates or empty URLs. */
export function allImages(p: Project): GalleryImage[] {
  const out: GalleryImage[] = [];
  const seen = new Set<string>();
  const push = (img: GalleryImage) => {
    if (!img.url || seen.has(img.url)) return;
    seen.add(img.url);
    out.push(img);
  };
  if (p.thumbnail?.url) push({ url: p.thumbnail.url, caption: p.thumbnail.alt || '' });
  for (const img of p.gallery?.images ?? []) push(img);
  return out;
}

const isVideo = (url: string) => /\.(mp4|webm|mov)(\?|#|$)/i.test(url);

/** Stills only — video can't sit in a fan or a card. */
export function stills(p: Project): GalleryImage[] {
  return allImages(p).filter((img) => !isVideo(img.url));
}

/**
 * The image that best represents the project for its kind: a product shot first if you made
 * one, else a screenshot of the right type, else the thumbnail.
 */
export function coverImage(p: Project): string {
  const imgs = stills(p);
  const kind = sheetKind(p);
  const want = kind === 'mobile' ? 'mobile' : 'web';
  return (
    imgs.find((i) => i.type === 'product')?.url ??
    imgs.find((i) => i.type === want)?.url ??
    imgs[0]?.url ??
    ''
  );
}

/** Three frames for the hover fan: real images when there are three, crops of one otherwise. */
export function fanFrames(p: Project): { url: string; position: string }[] {
  const imgs = stills(p);
  if (imgs.length === 0) return [];
  if (imgs.length >= 3) return imgs.slice(0, 3).map((i) => ({ url: i.url, position: 'top center' }));
  const base = imgs[0].url;
  return [
    { url: base, position: 'top left' },
    { url: imgs[1]?.url ?? base, position: imgs[1] ? 'top center' : 'center 40%' },
    { url: base, position: 'bottom right' },
  ];
}

/** Results often arrive as "- 23 screens across…"; strip list markers authors typed in. */
export function cleanResult(line: string): string {
  return line.replace(/^\s*[-–•▎]+\s*/, '').trim();
}

/**
 * "23 screens across 14 features — shop, …" → { value: '23', label: 'screens across 14 features' }.
 * Only a line that *starts* with a number becomes a stat tile.
 */
export function toStat(line: string): { value: string; label: string } | null {
  const m = /^(\d[\d,.]*\+?)\s+([^—–;:,(]+)/.exec(cleanResult(line));
  if (!m) return null;
  const label = m[2].trim().split(/\s+/).slice(0, 4).join(' ');
  return { value: m[1], label };
}

export function githubRepo(p: Project): string | null {
  for (const link of p.links ?? []) {
    const m = /github\.com\/([\w.-]+)\/([\w.-]+?)(?:\.git)?(?:[/?#]|$)/i.exec(link.url);
    if (m && !/releases\/download/i.test(link.url)) return `${m[1]}/${m[2]}`;
  }
  return null;
}

/** A link's URL with a scheme, so "zook.hearvie.dev" still works as an href. */
export function hrefOf(url: string): string {
  return /^https?:\/\//i.test(url) ? url : `https://${url.replace(/^\/+/, '')}`;
}

export function hostOf(url: string): string {
  try {
    return new URL(hrefOf(url)).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

/** One-liner for rows and cards: the description's first sentence. */
export function oneLiner(p: Project): string {
  const d = (p.overview?.description ?? '').trim();
  const first = d.split(/(?<=[.!?])\s+/)[0] ?? d;
  return first.length > 120 ? `${first.slice(0, 117).trimEnd()}…` : first;
}

/** Safe CSS view-transition-name for a project, shared by its card and its sheet header. */
export function vtName(p: Project): string {
  return `project-${String(p.id).replace(/[^a-zA-Z0-9_-]/g, '')}`;
}

export const altProjectHref = (p: Project) => `/project/${encodeURIComponent(String(p.id))}/alt`;
