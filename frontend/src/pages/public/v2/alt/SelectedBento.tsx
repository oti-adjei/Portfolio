import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import type { Project } from '@/types/siteContent';
import ProjectIcon from './ProjectIcon';
import { coverImage, isDark, oneLiner, shortKind, tint, vtName } from './look';

/**
 * Tile sizes in order, as [desktop cols, rows, tablet cols, rows] on a 12- / 6-column grid.
 * With `grid-auto-flow: dense` and the intro tile pinned top-right, six projects pack into
 * the exact canvas layout; other counts still fill top to bottom.
 */
const SIZES: [number, number, number, number][] = [
  [6, 5, 4, 4], // big
  [3, 6, 2, 6], // tall column
  [3, 4, 2, 3], // tall
  [4, 4, 2, 3], // square → peek
  [2, 4, 2, 3], // narrow
  [6, 3, 4, 2], // wide strip → peek
];
const EXTRA: [number, number, number, number] = [4, 4, 3, 3];
const PEEK = new Set([3, 5]);

export default function SelectedBento({ projects, total, hrefFor }: { projects: Project[]; total: number; hrefFor: (p: Project) => string }) {
  return (
    <div className="wa-bento">
      {projects.map((p, i) => {
        const [dc, dr, tc, tr] = SIZES[i] ?? EXTRA;
        const style = { '--dc': dc, '--dr': dr, '--tc': tc, '--tr': tr, animationDelay: `${i * 50}ms`, viewTransitionName: vtName(p) } as CSSProperties;
        return <Tile key={p.id} project={p} to={hrefFor(p)} style={style} peek={PEEK.has(i)} />;
      })}
      <div className="wa-t wa-intro" aria-hidden="true">
        <span className="wa-mono" style={{ color: 'var(--muted)' }}>Selected</span>
        <span style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 'auto' }}>
          <span style={{ fontSize: 64, lineHeight: 0.9, letterSpacing: '-0.04em' }}>{String(projects.length).padStart(2, '0')}</span>
          <span style={{ fontSize: 15, color: 'var(--muted)' }}>of {total} projects</span>
        </span>
      </div>
    </div>
  );
}

function Tile({ project: p, to, style, peek }: { project: Project; to: string; style: CSSProperties; peek: boolean }) {
  const cover = coverImage(p);
  const bg = tint(p);
  const title = p.title.trim();

  // No image: a type tile — big lettering on the project's tint (dark for tools).
  if (!cover) {
    const dark = isDark(bg);
    return (
      <Link to={to} viewTransition className={`wa-t ${dark ? 'wa-t-dark' : ''}`} style={{ ...style, background: bg }}>
        <span className="wa-mono" style={{ display: 'flex', justifyContent: 'space-between', opacity: 0.6 }}>
          <span>{shortKind(p)}</span>
          <span>{p.year}</span>
        </span>
        <span className="wa-t-word">{title.toLowerCase()}</span>
        <span style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 'auto' }}>
          {p.tags.slice(0, 3).map((t) => (
            <span key={t} className="wa-tagchip" style={dark ? undefined : { borderColor: 'rgba(2,35,28,.2)' }}>{t.trim()}</span>
          ))}
        </span>
        <span style={{ fontSize: 14, lineHeight: 1.5, opacity: 0.75, marginTop: 16 }}>{oneLiner(p)}</span>
        <span className="wa-go" aria-hidden="true">↗</span>
      </Link>
    );
  }

  // Peek: text on the tint, the screenshot sliding in from the bottom edge.
  if (peek) {
    return (
      <Link to={to} viewTransition className="wa-t" style={{ ...style, background: bg, color: isDark(bg) ? '#F6F5F1' : undefined }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 12, position: 'relative', zIndex: 1 }}>
          <ProjectIcon project={p} look="white" className="wa-ic" style={{ width: 40, height: 40, borderRadius: 11, background: '#fff', color: 'var(--ink)', fontSize: 15 }} />
          <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            <span style={{ fontSize: 20, letterSpacing: '-0.01em' }}>{title}</span>
            <span style={{ fontSize: 13, opacity: 0.7, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{oneLiner(p)}</span>
          </span>
        </span>
        <img className="wa-peek-img" src={cover} alt="" loading="lazy" />
        <span className="wa-go" aria-hidden="true">↗</span>
      </Link>
    );
  }

  // Image: the cover fills the tile, name in a pill.
  return (
    <Link to={to} viewTransition className="wa-t wa-dim" style={{ ...style, background: bg }}>
      <img className="wa-fill" src={cover} alt="" loading="lazy" />
      <span className="wa-chip">
        <b>{title}</b>
        <em>
          {shortKind(p)} · {p.year}
        </em>
      </span>
      <span className="wa-go" aria-hidden="true">↗</span>
    </Link>
  );
}
