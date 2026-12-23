import { useMemo, useState } from 'react';
import { useContent } from '@/public/contexts/PublicContentContext';
import type { ProjectStatus } from '@/types/siteContent';
import Shell from '../Shell';
import IndexCard from './IndexCard';
import IndexRow from './IndexRow';
import SelectedBento from './SelectedBento';
import ViewToggle, { type IndexView } from './ViewToggle';
import { altProjectHref, STATUS_LABEL, statusOf } from './look';
import './alt.css';

type Filter = 'all' | ProjectStatus;
const FILTER_ORDER: ProjectStatus[] = ['shipped', 'building', 'experiment'];
const FILTER_LABEL: Record<ProjectStatus, string> = { ...STATUS_LABEL, experiment: 'Experiments' };

/**
 * Design D work page, built alongside the current /works until it replaces it:
 * Selected (featured) as a bento, everything else as an Index you can view as a list or cards
 * and filter by status.
 */
export default function WorksAltPage() {
  const { content } = useContent();
  const projects = useMemo(() => content.projects ?? [], [content.projects]);
  const [view, setView] = useState<IndexView>('list');
  const [filter, setFilter] = useState<Filter>('all');

  const { selected, rest } = useMemo(() => {
    const featured = projects.filter((p) => p.featured);
    // Before any project is marked featured (or against an API without the field) fall back to
    // the first six, so the page is never an empty bento.
    const sel = featured.length > 0 ? featured : projects.slice(0, 6);
    const ids = new Set(sel.map((p) => p.id));
    return { selected: sel, rest: projects.filter((p) => !ids.has(p.id)) };
  }, [projects]);

  const counts = useMemo(() => {
    const c: Record<ProjectStatus, number> = { shipped: 0, building: 0, experiment: 0 };
    for (const p of rest) c[statusOf(p)] += 1;
    return c;
  }, [rest]);

  const shown = filter === 'all' ? rest : rest.filter((p) => statusOf(p) === filter);
  const years = rest.map((p) => Number(p.year)).filter(Boolean);
  const span = years.length ? `${Math.min(...years)}–${Math.max(...years)}` : '';

  const filters = (
    <div className="wa-filters" role="group" aria-label="Filter by status">
      <button type="button" className="wa-filter" aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>
        All<span>{rest.length}</span>
      </button>
      {FILTER_ORDER.filter((s) => counts[s] > 0).map((s) => (
        <button key={s} type="button" className="wa-filter" aria-pressed={filter === s} onClick={() => setFilter(s)}>
          {FILTER_LABEL[s]}
          <span>{counts[s]}</span>
        </button>
      ))}
    </div>
  );

  // Changing view or filter remounts the list, so its rows rise in again.
  const listKey = `${view}-${filter}`;

  return (
    <Shell current="works">
      <div className="wa">
        <section className="wa-pad wa-hero">
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 18 }}>
            <span className="wa-pill-tag">Work</span>
            <h1 className="wa-h1">
              Things I&rsquo;ve built,
              <br />
              and some I&rsquo;m still building.
            </h1>
          </div>
          <p className="wa-sub">Products, developer tools and sites for clients. Selected first, everything else in the index.</p>
        </section>

        <section className="wa-pad" style={{ paddingBottom: 'clamp(64px, 8vw, 120px)' }}>
          <div className="wa-sec-h">
            <h2>
              Selected<small>{String(selected.length).padStart(2, '0')} of {projects.length}</small>
            </h2>
            <a className="wa-mono" href="#index" style={{ color: 'var(--muted)' }}>Index ↓</a>
          </div>
          <SelectedBento projects={selected} total={projects.length} hrefFor={altProjectHref} />
          <div className="wa-sel-cards wa-cards" style={{ ['--cols' as string]: 1 }}>
            {selected.map((p, i) => (
              <IndexCard key={p.id} project={p} to={altProjectHref(p)} index={i} />
            ))}
          </div>
        </section>

        {rest.length > 0 && (
          <section id="index" className="wa-pad wa-index" style={{ paddingBottom: 'clamp(80px, 10vw, 140px)', scrollMarginTop: 96 }}>
            <aside className="wa-index-side">
              <h2>Index</h2>
              <p className="wa-sub">
                {rest.length} more{span ? `, ${span}` : ''}: client sites, apps and things I built to learn. Hover a row for a preview.
              </p>
              {filters}
              <ViewToggle view={view} onChange={setView} />
            </aside>

            <div className="wa-index-main">
              <div className="wa-index-top">
                <div className="wa-sec-h" style={{ marginBottom: 0 }}>
                  <h2>
                    Index<small>{rest.length} more</small>
                  </h2>
                  <ViewToggle view={view} onChange={setView} />
                </div>
                {filters}
              </div>

              {view === 'list' ? (
                <div key={listKey}>
                  {shown.map((p, i) => (
                    <IndexRow key={p.id} project={p} to={altProjectHref(p)} index={i} />
                  ))}
                </div>
              ) : (
                <div key={listKey} className="wa-cards" style={{ paddingTop: 20 }}>
                  {shown.map((p, i) => (
                    <IndexCard key={p.id} project={p} to={altProjectHref(p)} index={i} />
                  ))}
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </Shell>
  );
}
