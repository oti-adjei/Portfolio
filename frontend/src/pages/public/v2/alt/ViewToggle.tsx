export type IndexView = 'list' | 'cards';

/** List/cards switch: a sliding pill, list bars that draw in, grid squares that pop in. */
export default function ViewToggle({ view, onChange }: { view: IndexView; onChange: (v: IndexView) => void }) {
  const list = view === 'list';
  const on = 'var(--ink)';
  const off = 'var(--fainter)';
  return (
    <div role="group" aria-label="Index view" className="wa-seg">
      <span className="wa-seg-pill" style={{ transform: `translateX(${list ? 0 : 40}px)` }} />
      <button type="button" className="wa-tog" aria-label="List view" aria-pressed={list} style={{ color: list ? on : off }} onClick={() => onChange('list')}>
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <rect className="bar" x="0" y="2" width="16" height="1.6" rx="0.8" fill="currentColor" />
          <rect className="bar" x="0" y="7.2" width="16" height="1.6" rx="0.8" fill="currentColor" style={{ transform: `scaleX(${list ? 1 : 0.7})`, transitionDelay: '50ms' }} />
          <rect className="bar" x="0" y="12.4" width="16" height="1.6" rx="0.8" fill="currentColor" style={{ transform: `scaleX(${list ? 1 : 0.45})`, transitionDelay: '100ms' }} />
        </svg>
      </button>
      <button type="button" className="wa-tog" aria-label="Card view" aria-pressed={!list} style={{ color: list ? off : on }} onClick={() => onChange('cards')}>
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          {[
            [1, 1],
            [9, 1],
            [1, 9],
            [9, 9],
          ].map(([x, y], i) => (
            <rect key={i} className="sq" x={x} y={y} width="6" height="6" rx="1.6" fill="currentColor" style={{ transform: `scale(${list ? 0.78 : 1})`, transitionDelay: `${i * 40}ms` }} />
          ))}
        </svg>
      </button>
    </div>
  );
}
