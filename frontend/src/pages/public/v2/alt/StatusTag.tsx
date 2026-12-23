import type { Project } from '@/types/siteContent';
import { STATUS_LABEL, statusOf } from './look';

const DOT = { building: '#f75124', experiment: '#8067f0', shipped: '#3F8F5F' } as const;

/** Only in-progress and experimental work is tagged; shipped is the default and stays quiet. */
export default function StatusTag({ project }: { project: Project }) {
  const s = statusOf(project);
  if (s === 'shipped') return null;
  return (
    <span className="wa-status">
      <i style={{ background: DOT[s] }} />
      {STATUS_LABEL[s]}
    </span>
  );
}
