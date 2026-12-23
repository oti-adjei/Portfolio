import type { CSSProperties } from 'react';
import type { Project } from '@/types/siteContent';
import { initials, letterTile } from './look';

interface ProjectIconProps {
  project: Project;
  /** `tile`: coloured lettered tile (rows). `white`: white squircle (cards, sheet header). */
  look: 'tile' | 'white';
  className: string;
  style?: CSSProperties;
}

/** The project's icon if it has one, otherwise its initials. */
export default function ProjectIcon({ project, look, className, style }: ProjectIconProps) {
  const lt = letterTile(project);
  const colours =
    look === 'tile' && !project.iconUrl
      ? { background: lt.bg, color: lt.fg, boxShadow: lt.ring ? 'inset 0 0 0 1px rgba(2,35,28,.18)' : undefined }
      : {};
  return (
    <span className={className} style={{ ...colours, ...style }} aria-hidden="true">
      {project.iconUrl ? <img src={project.iconUrl} alt="" loading="lazy" /> : initials(project.title)}
    </span>
  );
}
