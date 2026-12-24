import { useState } from 'react';
import SectionWrapper from '../ui/SectionWrapper';
import ProjectCard from '../ui/ProjectCard';
import { ExternalLink } from 'lucide-react';
import { projects, projectFilters, type ProjectCategory } from '@/data/projects';

const Projects = () => {
  const [activeFilter, setActiveFilter] = useState<'all' | ProjectCategory>('all');

  const filteredProjects = activeFilter === 'all'
    ? projects
    : projects.filter((p) => p.category === activeFilter);

  return (
    <SectionWrapper id="projects" className="py-16">
      <h2 className="section-title animated-underline">Projects</h2>

      <div className="flex flex-wrap justify-center gap-2 mb-8" role="group" aria-label="Filter projects">
        {projectFilters.map((filter) => {
          const count = filter.id === 'all'
            ? projects.length
            : projects.filter((p) => p.category === filter.id).length;
          return (
            <button
              key={filter.id}
              type="button"
              onClick={() => setActiveFilter(filter.id)}
              aria-pressed={activeFilter === filter.id}
              className={`filter-btn ${activeFilter === filter.id ? 'active' : ''}`}
            >
              {filter.label} <span className="opacity-60">({count})</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredProjects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>

      <div className="mt-8 text-center">
        <a
          href="https://github.com/DevSurafel?tab=repositories"
          data-umami-event="GitHub"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary inline-flex items-center gap-2"
        >
          View More on GitHub
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    </SectionWrapper>
  );
};

export default Projects;
