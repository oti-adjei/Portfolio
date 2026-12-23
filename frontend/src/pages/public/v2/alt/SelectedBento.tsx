import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import type { Project } from '@/types/siteContent';
import ProjectIcon from './ProjectIcon';
import { coverImage, isDark, oneLiner, shortKind, tint, vtName } from './look';

/**
 * Tile sizes in Selected order, as [desktop cols, rows, tablet cols, rows] on a 12- / 6-column
 * grid of 80px rows. Every tile is landscape or near-square, so a screenshot always reads:
 *
 *   desktop  [ big 7×5        ][ wide 5×3   ]      tablet  [ big 6×4          ]
 *            [                ][ intro 5×2  ]              [ 3×3   ][ 3×3     ]
 *            [ 3×4 ][ 3×4 ][ 3×4 ][ 3×4 ]                   [ 3×3   ][ 3×3     ]
 *                                                           [ wide 6×3         ]
 *
 * So the first project gets the most room: order Selected with the most visual product first.
 */
const SIZES: [number, number, number, number][] = [
  [7, 5, 6, 4],
  [5, 3, 3, 3],
  [3, 4, 3, 3],
  [3, 4, 3, 3],
  [3, 4, 3, 3],
  [3, 4, 6, 3],
];
const EXTRA: [number, number, number, number] = [3, 4, 3, 3];

export default function SelectedBento({ projects, total, hrefFor }: { projects: Project[]; total: number; hrefFor: (p: Project) => string }) {
  return (
    <div className="wa-bento">
      {projects.map((p, i) => {
        const [dc, dr, tc, tr] = SIZES[i] ?? EXTRA;
        const style = { '--dc': dc, '--dr': dr, '--tc': tc, '--tr': tr, animationDelay: `${i * 50}ms`, viewTransitionName: vtName(p) } as CSSProperties;
        return <Tile key={p.id} project={p} to={hrefFor(p)} style={style} big={i === 0} />;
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

function Tile({ project: p, to, style, big }: { project: Project; to: string; style: CSSProperties; big: boolean }) {
  const cover = coverImage(p);
  const bg = tint(p);
  const dark = isDark(bg);
  const title = p.title.trim();

  // No image: a type tile — big lettering on the project's tint (dark for tools).
  if (!cover) {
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

  // Peek: icon and name on the tint, the screenshot rising out of the bottom edge.
  return (
    <Link
      to={to}
      viewTransition
      className={`wa-t wa-pk ${big ? 'wa-pk-big' : ''}`}
      style={{ ...style, background: bg, color: dark ? '#F6F5F1' : undefined }}
    >
      <span className="wa-pk-head">
        <ProjectIcon project={p} look="white" className="wa-ic" />
        <span className="wa-pk-name">
          <b>{title}</b>
          <span>{oneLiner(p)}</span>
        </span>
      </span>
      <img className="wa-pk-img" src={cover} alt="" loading="lazy" />
      <span className="wa-go" aria-hidden="true">↗</span>
    </Link>
  );
}
