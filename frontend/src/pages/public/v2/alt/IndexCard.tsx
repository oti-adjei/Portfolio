import { Link } from 'react-router-dom';
import type { Project } from '@/types/siteContent';
import ProjectIcon from './ProjectIcon';
import StatusTag from './StatusTag';
import { coverImage, oneLiner, tint, vtName } from './look';

/** Nexvyn-style card: tinted panel, icon in a white squircle, screenshot peeking up. */
export default function IndexCard({ project, to, index }: { project: Project; to: string; index: number }) {
  const cover = coverImage(project);
  return (
    <Link to={to} viewTransition className="wa-card" style={{ animationDelay: `${index * 35}ms` }}>
      <span className="wa-cv" style={{ background: tint(project), viewTransitionName: vtName(project) }}>
        <ProjectIcon project={project} look="white" className="wa-cic" style={{ top: cover ? '30%' : '50%' }} />
        {cover && <img className="wa-cpk" src={cover} alt="" loading="lazy" />}
      </span>
      <span className="wa-ct">
        <b>{project.title.trim()}</b>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <StatusTag project={project} />
          <span className="wa-meta">{project.year}</span>
        </span>
      </span>
      <span className="wa-cd">{oneLiner(project)}</span>
    </Link>
  );
}
