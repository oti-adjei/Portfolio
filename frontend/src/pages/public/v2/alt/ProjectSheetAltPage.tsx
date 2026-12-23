import { useMemo, type CSSProperties, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useContent } from '@/public/contexts/PublicContentContext';
import GalleryMedia from '@/pages/public/v2/components/GalleryMedia';
import { linkMeta } from '@/shared/links/linkMeta';
import type { GalleryImage, Project } from '@/types/siteContent';
import Shell from '../Shell';
import ProjectIcon from './ProjectIcon';
import StatusTag from './StatusTag';
import { useGithubStars } from './useGithubStars';
import {
  allImages,
  altProjectHref,
  cleanResult,
  coverImage,
  githubRepo,
  hostOf,
  hrefOf,
  isDark,
  kindLabel,
  oneLiner,
  sheetKind,
  STATUS_LABEL,
  statusOf,
  tint,
  toStat,
  vtName,
  type SheetKind,
} from './look';
import './alt.css';

/**
 * A project as one sheet. Same skeleton for every project — hero, details box, the story,
 * the gallery, the next project — with the hero and gallery changing by kind: a browser frame
 * for the web, a phone for mobile, a macOS window for desktop apps, and a dark sheet for tools.
 */
export default function ProjectSheetAltPage() {
  const { id } = useParams<{ id: string }>();
  const { content } = useContent();
  const projects = useMemo(() => content.projects ?? [], [content.projects]);
  const idx = projects.findIndex((p) => String(p.id) === id);
  const project = idx >= 0 ? projects[idx] : undefined;
  const repo = project ? githubRepo(project) : null;
  const stars = useGithubStars(repo);

  if (!project) {
    return (
      <Shell current="works">
        <div className="wa wa-pad" style={{ padding: '128px 0', textAlign: 'center' }}>
          <p className="wa-mono" style={{ color: 'var(--faint)' }}>404</p>
          <h1 style={{ fontSize: 40, fontWeight: 500, margin: '12px 0 0' }}>Project not found</h1>
          <Link to="/works/alt" style={{ display: 'inline-block', marginTop: 24, textDecoration: 'underline' }}>
            ← Back to all work
          </Link>
        </div>
      </Shell>
    );
  }

  const prev = idx > 0 ? projects[idx - 1] : null;
  const next = projects[(idx + 1) % projects.length];
  const kind = sheetKind(project);
  const bg = tint(project);
  const dark = isDark(bg);
  const links = (project.links ?? []).filter((l) => l.url.trim());
  const primary = links.find((l) => linkMeta(l.url).primary) ?? links[0];
  const secondary = links.filter((l) => l !== primary);
  const sheetNo = String(idx + 1).padStart(2, '0');
  const title = project.title.trim();

  return (
    <Shell current="works">
      <div className="wa">
        <div className="wa-pad wa-top">
          <Link to="/works/alt" viewTransition className="wa-pill">
            ← All work
          </Link>
          <div className="wa-pn">
            {prev ? (
              <Link to={altProjectHref(prev)} viewTransition aria-label={`Previous: ${prev.title.trim()}`}>←</Link>
            ) : (
              <span aria-hidden="true">←</span>
            )}
            <Link to={altProjectHref(next)} viewTransition aria-label={`Next: ${next.title.trim()}`}>→</Link>
          </div>
        </div>

        <article className="wa-pad wa-sheet">
          {/* ---------- hero ---------- */}
          <header
            className={`wa-sh-hero ${dark ? 'wa-on-dark' : ''}`}
            style={{ background: bg, color: dark ? '#F6F5F1' : undefined, viewTransitionName: vtName(project) }}
          >
            <div className="wa-sh-txt">
              <ProjectIcon project={project} look="white" className="wa-sq" />
              <span className="wa-mono" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', opacity: 0.75 }}>
                {kindLabel(project)} · {project.year}
                <StatusTag project={project} />
              </span>
              <h1>{title}</h1>
              <p className="wa-lede" style={{ opacity: 0.85 }}>{oneLiner(project)}</p>
              <Actions primary={primary} secondary={secondary} repo={repo} stars={stars} />
            </div>
            <div className="wa-sh-vis">
              <HeroVisual project={project} kind={kind} dark={dark} />
            </div>
          </header>

          {/* ---------- details + story ---------- */}
          <section className="wa-detail">
            <dl className="wa-tb">
              <div className="wa-sheetno">
                <dt>Sheet</dt>
                <dd>
                  {sheetNo} / {String(projects.length).padStart(2, '0')}
                </dd>
              </div>
              <Row label="Client">{project.overview.client}</Row>
              <Row label="Role">{project.overview.role.replace(/[▎]/g, '').trim()}</Row>
              <Row label="Year">{project.year}</Row>
              <Row label="Status">{STATUS_LABEL[statusOf(project)]}</Row>
              <Row label="Stack">{project.tags.map((t) => t.trim()).join(' · ')}</Row>
              <Row label="Duration">{project.overview.duration}</Row>
              {stars !== null && <Row label="Stars">★ {stars.toLocaleString()}</Row>}
              {links.length > 0 && (
                <Row label="Links">
                  <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {links.map((l) => (
                      <a key={l.url} href={hrefOf(l.url)} target="_blank" rel="noreferrer" style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}>
                        {l.label.trim() || hostOf(l.url)} ↗
                      </a>
                    ))}
                  </span>
                </Row>
              )}
            </dl>
            <Story project={project} kind={kind} />
          </section>

          {/* ---------- gallery ---------- */}
          <Gallery project={project} kind={kind} />

          {/* ---------- next ---------- */}
          <section className="wa-next">
            <Link to={altProjectHref(next)} viewTransition className="wa-ncard">
              <span className="wa-nv" style={{ background: tint(next), viewTransitionName: vtName(next) }}>
                <ProjectIcon project={next} look="white" className="wa-sq" style={{ top: coverImage(next) ? '32%' : '50%' }} />
                {coverImage(next) && <img className="wa-npk" src={coverImage(next)} alt="" loading="lazy" />}
              </span>
              <span className="wa-nt">
                <span className="wa-mono" style={{ color: 'var(--faint)' }}>Next sheet</span>
                <b>{next.title.trim()} →</b>
                <span>{oneLiner(next)}</span>
              </span>
            </Link>
            <Link to="/works/alt" viewTransition className="wa-pill">
              All work
            </Link>
          </section>
        </article>

        {/* phone: the primary action stays reachable */}
        {primary && (
          <nav className="wa-actbar" aria-label="Project links">
            <a className="on" href={hrefOf(primary.url)} target="_blank" rel="noreferrer">
              {primaryLabel(primary)} ↗
            </a>
            {repo && primary.url.indexOf('github.com') === -1 && (
              <a href={`https://github.com/${repo}`} target="_blank" rel="noreferrer">
                GitHub{stars !== null ? ` ★ ${stars}` : ''}
              </a>
            )}
          </nav>
        )}
      </div>
    </Shell>
  );
}

type LinkItem = { label: string; url: string };

function primaryLabel(link: LinkItem): string {
  const label = link.label.trim();
  if (label) return label;
  if (link.url.includes('github.com')) return 'GitHub';
  return 'Visit site';
}

function Actions({ primary, secondary, repo, stars }: { primary?: LinkItem; secondary: LinkItem[]; repo: string | null; stars: number | null }) {
  if (!primary) return null;
  return (
    <div className="wa-acts">
      <a className="wa-btn wa-b1" href={hrefOf(primary.url)} target="_blank" rel="noreferrer">
        <span className="wa-dot" />
        {primaryLabel(primary)} ↗
      </a>
      {secondary.slice(0, 2).map((l) => {
        const isRepo = repo !== null && l.url.includes(`github.com/${repo}`);
        return (
          <a key={l.url} className="wa-btn wa-b2" href={hrefOf(l.url)} target="_blank" rel="noreferrer">
            <i className={linkMeta(l.url).icon} aria-hidden="true" />
            {l.label.trim() || hostOf(l.url)}
            {isRepo && stars !== null ? ` ★ ${stars}` : ''}
          </a>
        );
      })}
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  if (children === '' || children === null || children === undefined) return null;
  return (
    <div>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/* ---------- hero visual per kind ---------- */

function HeroVisual({ project, kind, dark }: { project: Project; kind: SheetKind; dark: boolean }) {
  const cover = coverImage(project);
  const host = hostOf(project.links?.[0]?.url ?? '') || project.title.trim().toLowerCase();

  if (!cover) {
    // No image: the name set large, the tool-sheet treatment, on any kind.
    return (
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: 48, gap: 20 }}>
        <span className="wa-word" style={{ color: dark ? '#F6F5F1' : 'var(--ink)' }}>{project.title.trim().toLowerCase()}</span>
        <span style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {project.tags.slice(0, 4).map((t) => (
            <span key={t} className="wa-tagchip" style={dark ? undefined : { borderColor: 'rgba(2,35,28,.2)' }}>{t.trim()}</span>
          ))}
        </span>
      </div>
    );
  }

  if (kind === 'mobile') {
    return (
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', overflow: 'hidden' }}>
        <div style={{ width: 'min(300px, 62%)', marginBottom: -60, borderRadius: 40, padding: 10, background: '#0F1412', boxShadow: '0 24px 60px rgba(2,35,28,.3)' }}>
          <img src={cover} alt="" style={{ display: 'block', width: '100%', aspectRatio: '9 / 19', objectFit: 'cover', objectPosition: 'top', borderRadius: 31 }} />
        </div>
      </div>
    );
  }

  const isWindow = kind === 'desktop';
  return (
    <div className="wa-peek">
      <div className="wa-frame">
        <div className={`wa-bar ${isWindow ? 'wa-win' : ''}`}>
          <i />
          <i />
          <i />
          <span>{isWindow ? project.title.trim() : host}</span>
        </div>
        <img src={cover} alt={project.thumbnail?.alt || ''} />
      </div>
    </div>
  );
}

/* ---------- story ---------- */

function Story({ project, kind }: { project: Project; kind: SheetKind }) {
  const d = project.details;
  const results = (d.results ?? []).map(cleanResult).filter(Boolean);
  const stats = results.map(toStat).filter((s): s is { value: string; label: string } => s !== null);
  // Tool sheets show results as a pipeline of steps; others as numbered outcomes.
  const showStats = kind !== 'tool' && stats.length >= 2;
  const description = project.overview.description.trim();
  const lede = oneLiner(project);
  const intro = description.length > lede.length + 10 ? description : '';

  return (
    <div className="wa-story">
      {intro && (
        <div>
          <h2>Overview</h2>
          <p>{intro}</p>
        </div>
      )}
      {d.challenge?.trim() && (
        <div>
          <h2>Challenge</h2>
          <p>{d.challenge.trim()}</p>
        </div>
      )}
      {d.solution?.trim() && (
        <div>
          <h2>{kind === 'tool' ? 'How it works' : 'Approach'}</h2>
          <p>{d.solution.trim()}</p>
        </div>
      )}
      {results.length > 0 && (
        <div>
          <h2>Outcome</h2>
          {showStats ? (
            <div className="wa-stats">
              {stats.slice(0, 4).map((s) => (
                <div key={s.label} className="wa-stat">
                  <b>{s.value}</b>
                  <span>{s.label}</span>
                </div>
              ))}
            </div>
          ) : null}
          <ul className="wa-out" style={showStats ? { marginTop: 16 } : undefined}>
            {results.map((r, i) => (
              <li key={r}>
                <span>{String(i + 1).padStart(2, '0')}</span>
                {r}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/* ---------- gallery ---------- */

/**
 * Layout spans on a 12-column grid, chosen per image by its type: phone screens sit three
 * across, website and desktop screenshots run wide, product shots take a large square.
 */
function spanFor(img: GalleryImage, kind: SheetKind, i: number): CSSProperties {
  const type = img.type ?? (kind === 'mobile' ? 'mobile' : 'web');
  if (type === 'mobile') return { gridColumn: 'span 4' };
  if (type === 'product') return { gridColumn: i === 0 ? 'span 12' : 'span 6' };
  return { gridColumn: i % 3 === 0 ? 'span 12' : 'span 6' };
}

function Gallery({ project, kind }: { project: Project; kind: SheetKind }) {
  // The cover already headlines the sheet; the gallery holds everything else.
  const cover = coverImage(project);
  const images = allImages(project).filter((img) => img.url !== cover);
  if (images.length === 0) return null;
  const host = hostOf(project.links?.[0]?.url ?? '');

  return (
    <section>
      <div className="wa-sec-h">
        <h2>
          Gallery<small>{images.length}</small>
        </h2>
      </div>
      <div className="wa-gal">
        {images.map((img, i) => {
          const type = img.type ?? (kind === 'mobile' ? 'mobile' : 'web');
          const framed = type === 'web' && kind !== 'mobile';
          return (
            <figure key={img.url} className="wa-fig" style={spanFor(img, kind, i)}>
              {framed ? (
                <div className="wa-frame">
                  <div className={`wa-bar ${kind === 'desktop' ? 'wa-win' : ''}`}>
                    <i />
                    <i />
                    <i />
                    <span>{kind === 'desktop' ? project.title.trim() : host}</span>
                  </div>
                  <GalleryMedia url={img.url} caption={img.caption} className="w-full h-auto block" />
                </div>
              ) : (
                <div
                  className="wa-tile"
                  style={type === 'mobile' ? { aspectRatio: '9 / 19', background: tint(project) } : { aspectRatio: type === 'product' ? '4 / 3' : '16 / 10' }}
                >
                  <GalleryMedia url={img.url} caption={img.caption} className="w-full h-full object-cover" />
                </div>
              )}
              {img.caption?.trim() && (
                <figcaption>
                  <b>Fig. {String(i + 1).padStart(2, '0')}</b>
                  {img.caption.trim()}
                </figcaption>
              )}
            </figure>
          );
        })}
      </div>
    </section>
  );
}
