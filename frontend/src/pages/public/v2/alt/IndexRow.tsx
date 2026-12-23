import { Link } from 'react-router-dom';
import type { Project } from '@/types/siteContent';
import ProjectIcon from './ProjectIcon';
import StatusTag from './StatusTag';
import { fanFrames, oneLiner, shortKind, vtName } from './look';

/** Icon, name over a one-liner, type · year, ↗. Hovering opens a fan of previews. */
export default function IndexRow({ project, to, index }: { project: Project; to: string; index: number }) {
  const frames = fanFrames(project);
  return (
    <Link to={to} viewTransition className="wa-row" style={{ animationDelay: `${index * 35}ms` }}>
      <span className="wa-row-top">
        <ProjectIcon project={project} look="tile" className="wa-ic" style={{ viewTransitionName: vtName(project) }} />
        <span className="wa-row-txt">
          <span className="wa-row-t">
            <span>{project.title.trim()}</span>
            <StatusTag project={project} />
          </span>
          <span className="wa-row-d">{oneLiner(project)}</span>
        </span>
        <span className="wa-meta">
          <span className="wa-kind">{shortKind(project)} · </span>
          {project.year}
        </span>
        <span className="wa-arr" aria-hidden="true">↗</span>
      </span>
      {frames.length > 0 && (
        <span className="wa-exp" aria-hidden="true">
          <span className="wa-exp-in">
            <span className="wa-fan">
              {frames.map((f, i) => (
                <img key={i} src={f.url} alt="" loading="lazy" style={{ objectPosition: f.position }} />
              ))}
            </span>
          </span>
        </span>
      )}
    </Link>
  );
}
