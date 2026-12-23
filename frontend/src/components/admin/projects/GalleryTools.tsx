import { useEffect, useRef, useState, type DragEvent } from 'react';
import { useAuth } from '../../../admin/contexts/AdminAuthContext';
import { captureSiteScreenshot, fetchImportStatus, uploadImage } from '../../../admin/services/adminApi';
import { resizeToWebp } from '../../../shared/images/resize';
import { isMockMode } from '../../../shared/config/runtime';
import type { GalleryImage } from '../../../types/siteContent';
import { Button, Notice } from '../ui';
import { IMAGE_TYPE_OPTIONS, type ImageType } from './imageTypes';

interface GalleryToolsProps {
  /** Default address for screenshots: the project's first link. */
  siteUrl: string;
  onAdd: (images: GalleryImage[]) => void;
}

/**
 * Two faster ways to fill a gallery than one ImageField at a time: drop several files at
 * once, or capture the live site as a desktop or phone screenshot.
 */
export default function GalleryTools({ siteUrl, onAdd }: GalleryToolsProps) {
  const { token } = useAuth();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [type, setType] = useState<ImageType>('product');
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');
  const [shotUrl, setShotUrl] = useState(siteUrl);
  const [shooting, setShooting] = useState<'desktop' | 'mobile' | null>(null);
  const [canShoot, setCanShoot] = useState(false);

  useEffect(() => {
    if (!token || isMockMode()) return;
    fetchImportStatus(token)
      .then((s) => setCanShoot(s.screenshots))
      .catch(() => setCanShoot(false));
  }, [token]);

  const uploadAll = async (files: File[]) => {
    const images = files.filter((f) => f.type.startsWith('image/'));
    if (images.length === 0) return;
    setError('');
    setProgress({ done: 0, total: images.length });
    const added: GalleryImage[] = [];
    try {
      for (const file of images) {
        const blob = await resizeToWebp(file);
        let url: string;
        if (isMockMode()) {
          url = URL.createObjectURL(blob);
        } else {
          if (!token) throw new Error('Not authenticated');
          url = (await uploadImage(token, blob, file.name, 'projects')).url;
        }
        added.push({ url, caption: '', type });
        setProgress({ done: added.length, total: images.length });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      if (added.length) onAdd(added);
      setProgress(null);
    }
  };

  const shoot = async (device: 'desktop' | 'mobile') => {
    if (!token || !shotUrl.trim()) return;
    setError('');
    setShooting(device);
    try {
      const url = await captureSiteScreenshot(token, shotUrl.trim(), device);
      onAdd([{ url, caption: '', type: device === 'mobile' ? 'mobile' : 'web' }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Screenshot failed.');
    } finally {
      setShooting(null);
    }
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    void uploadAll(Array.from(event.dataTransfer.files));
  };

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`rounded-2xl border border-dashed p-5 space-y-3 transition-colors ${
          dragging ? 'border-signal bg-signal/5' : 'border-gray-300 bg-white'
        }`}
      >
        <p className="text-[13px] font-medium text-gray-900">Add several images</p>
        <p className="text-[12px] text-gray-500">Drop files here or pick them. Each is resized to 1600px WebP.</p>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={type}
            onChange={(e) => setType(e.target.value as ImageType)}
            aria-label="These images are"
            className="px-3 py-2 rounded-xl bg-white ring-1 ring-gray-200 text-[12px]"
          >
            {IMAGE_TYPE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <Button icon="ri-upload-2-line" loading={progress !== null} onClick={() => inputRef.current?.click()}>
            {progress ? `Uploading ${progress.done + 1} of ${progress.total}…` : 'Choose images'}
          </Button>
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            multiple
            className="hidden"
            onChange={(e) => {
              void uploadAll(Array.from(e.target.files ?? []));
              e.target.value = '';
            }}
          />
        </div>
      </div>

      <div className="rounded-2xl ring-1 ring-gray-200 bg-white p-5 space-y-3">
        <p className="text-[13px] font-medium text-gray-900">Capture from the live site</p>
        <p className="text-[12px] text-gray-500">
          {canShoot ? 'Takes a fresh screenshot and adds it to the gallery.' : 'Off until the screenshot token is set.'}
        </p>
        <input
          type="url"
          value={shotUrl}
          onChange={(e) => setShotUrl(e.target.value)}
          placeholder="https://…"
          aria-label="Page to capture"
          disabled={!canShoot}
          className="w-full px-4 py-2.5 rounded-xl bg-white ring-1 ring-gray-200 text-[13px] disabled:bg-gray-50"
        />
        <div className="flex gap-2">
          <Button icon="ri-computer-line" disabled={!canShoot || !shotUrl.trim()} loading={shooting === 'desktop'} onClick={() => void shoot('desktop')}>
            Desktop
          </Button>
          <Button icon="ri-smartphone-line" disabled={!canShoot || !shotUrl.trim()} loading={shooting === 'mobile'} onClick={() => void shoot('mobile')}>
            Phone
          </Button>
        </div>
      </div>

      {error && (
        <div className="md:col-span-2">
          <Notice tone="error" onDismiss={() => setError('')}>{error}</Notice>
        </div>
      )}
    </div>
  );
}
