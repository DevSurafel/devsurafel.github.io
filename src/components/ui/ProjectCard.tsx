import { ExternalLink, Github, Star } from 'lucide-react';
import type { Project } from '@/data/projects';

const categoryLabel: Record<Project['category'], string> = {
  web: 'Web',
  ai: 'AI / ML',
  systems: 'Systems',
};

interface ProjectCardProps {
  project: Project;
}

const ProjectCard = ({ project }: ProjectCardProps) => {
  const Icon = project.icon;

  return (
    <article className="project-card group flex flex-col">
      {/* Banner: gradient + icon instead of a stock photo */}
      <div className={`relative h-36 overflow-hidden bg-gradient-to-br ${project.accent}`}>
        <div className="project-card-grid absolute inset-0 opacity-30" aria-hidden="true" />
        <Icon
          className="absolute -right-4 -bottom-6 w-32 h-32 text-white/15 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6"
          aria-hidden="true"
        />
        <div className="relative h-full p-5 flex items-start justify-between">
          <div className="w-12 h-12 rounded-xl bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center">
            <Icon className="w-6 h-6 text-white" aria-hidden="true" />
          </div>
          <div className="flex gap-1.5">
            {project.featured && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-white bg-black/25 backdrop-blur-sm px-2 py-1 rounded-md">
                <Star className="w-3 h-3" aria-hidden="true" /> Featured
              </span>
            )}
            <span className="text-[11px] font-semibold text-white bg-black/25 backdrop-blur-sm px-2 py-1 rounded-md">
              {categoryLabel[project.category]}
            </span>
          </div>
        </div>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-display font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">
          {project.title}
        </h3>
        <p className="text-sm text-muted-foreground mb-4 line-clamp-4 leading-relaxed">{project.description}</p>

        <ul className="flex flex-wrap gap-1.5 mb-5" aria-label="Tech stack">
          {project.tools.map((tool) => (
            <li key={tool} className="tech-chip">
              {tool}
            </li>
          ))}
        </ul>

        <div className="mt-auto flex flex-wrap gap-2">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="project-btn project-btn-primary"
            >
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
              Live Demo
            </a>
          )}
          <a
            href={project.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="project-btn project-btn-secondary"
          >
            <Github className="w-4 h-4" aria-hidden="true" />
            Source Code
          </a>
        </div>
      </div>
    </article>
  );
};

export default ProjectCard;
