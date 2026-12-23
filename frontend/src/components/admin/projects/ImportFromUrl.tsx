import { useEffect, useState } from 'react';
import { useAuth } from '../../../admin/contexts/AdminAuthContext';
import {
  fetchImportStatus,
  importProjectFromUrl,
  type ImportPreview,
} from '../../../admin/services/adminApi';
import { isMockMode } from '../../../shared/config/runtime';
import type { Project } from '../../../types/siteContent';
import { Button, Notice } from '../ui';

type Item = 'title' | 'description' | 'thumbnail' | 'icon' | 'screenshot' | 'link';

interface ImportFromUrlProps {
  project: Project;
  onApply: (next: Project) => void;
}

/**
 * Paste a project's live URL and pull in what the site already says about itself: title,
 * description, share image, icon, and (with the screenshot token) a fresh screenshot. Nothing
 * is applied until you tick what to keep, and the project still has to be saved.
 */
export default function ImportFromUrl({ project, onApply }: ImportFromUrlProps) {
  const { token } = useAuth();
  const [url, setUrl] = useState(project.links?.[0]?.url ?? '');
  const [withShot, setWithShot] = useState(true);
  const [canShoot, setCanShoot] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [picked, setPicked] = useState<Record<Item, boolean>>({
    title: false, description: false, thumbnail: false, icon: false, screenshot: false, link: false,
  });

  useEffect(() => {
    if (!token || isMockMode()) return;
    fetchImportStatus(token)
      .then((s) => setCanShoot(s.screenshots))
      .catch(() => setCanShoot(false));
  }, [token]);

  const run = async () => {
    if (!token || !url.trim()) return;
    setBusy(true);
    setError('');
    setPreview(null);
    try {
      const result = await importProjectFromUrl(token, url.trim(), canShoot && withShot);
      setPreview(result);
      // Pre-tick only what fills a gap, so an import never silently overwrites your writing.
      const hasLink = (project.links ?? []).some((l) => sameSite(l.url, result.url));
      setPicked({
        title: Boolean(result.title) && !project.title.trim(),
        description: Boolean(result.description) && !project.overview.description.trim(),
        thumbnail: Boolean(result.thumbnailUrl || result.screenshotUrl) && !project.thumbnail.url,
        icon: Boolean(result.iconUrl) && !project.iconUrl,
        screenshot: Boolean(result.screenshotUrl),
        link: !hasLink,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Import failed.');
    } finally {
      setBusy(false);
    }
  };

  const apply = () => {
    if (!preview) return;
    let next: Project = { ...project };
    if (picked.title && preview.title) next.title = cleanTitle(preview.title);
    if (picked.description && preview.description) {
      next = { ...next, overview: { ...next.overview, description: preview.description } };
    }
    if (picked.thumbnail) {
      const src = preview.thumbnailUrl || preview.screenshotUrl;
      if (src) next = { ...next, thumbnail: { url: src, alt: next.thumbnail.alt || cleanTitle(preview.title) } };
    }
    if (picked.icon && preview.iconUrl) next.iconUrl = preview.iconUrl;
    if (picked.screenshot && preview.screenshotUrl) {
      next = {
        ...next,
        gallery: {
          images: [
            ...next.gallery.images,
            { url: preview.screenshotUrl, caption: 'Home page', type: 'web' as const },
          ],
        },
      };
    }
    if (picked.link) {
      next = { ...next, links: [...(next.links ?? []), { label: 'Website', url: preview.url }] };
    }
    onApply(next);
    setPreview(null);
  };

  const rows: { id: Item; label: string; detail: string; image?: string; show: boolean }[] = preview
    ? [
        { id: 'title', label: 'Title', detail: cleanTitle(preview.title), show: Boolean(preview.title) },
        { id: 'description', label: 'Description', detail: preview.description, show: Boolean(preview.description) },
        {
          id: 'thumbnail',
          label: 'Thumbnail',
          detail: preview.thumbnailUrl ? 'The site’s share image' : 'The screenshot',
          image: preview.thumbnailUrl || preview.screenshotUrl,
          show: Boolean(preview.thumbnailUrl || preview.screenshotUrl),
        },
        { id: 'icon', label: 'Icon', detail: 'The site’s app icon', image: preview.iconUrl, show: Boolean(preview.iconUrl) },
        {
          id: 'screenshot',
          label: 'Screenshot',
          detail: 'Add to the gallery as a website screenshot',
          image: preview.screenshotUrl,
          show: Boolean(preview.screenshotUrl),
        },
        { id: 'link', label: 'Link', detail: `Add “Website” → ${preview.url}`, show: true },
      ]
    : [];

  return (
    <div className="rounded-2xl bg-cream-surface/60 ring-1 ring-black/5 p-5 space-y-4">
      <div>
        <p className="text-[13px] font-medium text-gray-900">Import from URL</p>
        <p className="text-[12px] text-gray-500">
          Pulls the title, description, share image and icon from the live site
          {canShoot ? ', and takes a screenshot' : ''}. You choose what to keep.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && void run()}
          placeholder="https://your-project.com"
          aria-label="Project URL"
          className="flex-1 px-4 py-2.5 rounded-xl bg-white ring-1 ring-gray-200 text-[13px] placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-signal/50"
        />
        <Button variant="primary" icon="ri-download-cloud-2-line" loading={busy} disabled={!url.trim() || isMockMode()} onClick={() => void run()}>
          {busy ? 'Importing…' : 'Import'}
        </Button>
      </div>

      <label className={`flex items-center gap-2 text-[12px] ${canShoot ? 'text-gray-600' : 'text-gray-400'}`}>
        <input type="checkbox" checked={canShoot && withShot} disabled={!canShoot} onChange={(e) => setWithShot(e.target.checked)} />
        Take a screenshot
        {!canShoot && <span>(off until the screenshot token is set)</span>}
      </label>

      {isMockMode() && <Notice>Import needs the API — it is off in mock mode.</Notice>}
      {error && <Notice tone="error" onDismiss={() => setError('')}>{error}</Notice>}

      {preview && (
        <div className="space-y-3">
          {preview.warnings.length > 0 && (
            <Notice>
              {preview.warnings.map((w) => (
                <span key={w} className="block">{w}</span>
              ))}
            </Notice>
          )}
          <ul className="divide-y divide-gray-200 rounded-xl bg-white ring-1 ring-gray-200">
            {rows.filter((r) => r.show).map((r) => (
              <li key={r.id}>
                <label className="flex items-center gap-3 px-4 py-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={picked[r.id]}
                    onChange={(e) => setPicked({ ...picked, [r.id]: e.target.checked })}
                  />
                  {r.image ? (
                    <img src={r.image} alt="" className="w-12 h-12 rounded-lg object-cover bg-gray-100 shrink-0" />
                  ) : null}
                  <span className="min-w-0">
                    <span className="block text-[12px] font-medium text-gray-900">{r.label}</span>
                    <span className="block text-[12px] text-gray-500 truncate">{r.detail}</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
          <div className="flex gap-2 justify-end">
            <Button variant="ghost" onClick={() => setPreview(null)}>Discard</Button>
            <Button variant="primary" icon="ri-check-line" onClick={apply}>Apply selected</Button>
          </div>
        </div>
      )}
    </div>
  );
}

/** "Tinsdo | A calm AI planner for Mac" → "Tinsdo". Sites put the product name first. */
function cleanTitle(title: string): string {
  return title.split(/\s+[|—–·-]\s+/)[0].trim() || title.trim();
}

function sameSite(a: string, b: string): boolean {
  try {
    return new URL(a).hostname.replace(/^www\./, '') === new URL(b).hostname.replace(/^www\./, '');
  } catch {
    return false;
  }
}
