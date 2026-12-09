import { useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { GitHubIcon } from '../ui/BrandIcons';
import type { ProjectEntry } from '../../data/projects';
import { prefersReducedMotion } from '../../animations/gsap';
import { Button } from '../ui/Button';
import { ImagePlaceholder } from '../ui/ImagePlaceholder';

interface ProjectItemProps {
  project: ProjectEntry;
  reversed?: boolean;
}

export function ProjectItem({ project, reversed = false }: ProjectItemProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion()) return;
    if (typeof window !== 'undefined' && !window.matchMedia('(pointer: fine)').matches) return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 5, ry: x * 6 });
  };

  const handleMouseLeave = () => setTilt({ rx: 0, ry: 0 });

  return (
    <article
      id={`project-${project.id}`}
      className="gsap-reveal grid grid-cols-12 items-center gap-3 sm:gap-8 border-t border-[var(--border-subtle)] pt-8 sm:pt-12 lg:gap-12 lg:pt-16"
    >
      {/* Project Visual Preview */}
      <div
        className={`col-span-6 lg:col-span-7 ${reversed ? 'order-2' : 'order-1'}`}
        style={{ perspective: '1200px' }}
      >
        <div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          data-cursor="view"
          style={{
            transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
            transition:
              tilt.rx === 0 && tilt.ry === 0
                ? 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)'
                : 'transform 0.12s ease-out',
          }}
          className="group relative overflow-hidden rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
        >
          <ImagePlaceholder
            src={project.image.src}
            alt={project.image.alt}
            aspectClass="aspect-[16/10]"
            isPlaceholder={project.image.isPlaceholder}
            placeholderLabel={`PROJECT ${project.index} PREVIEW`}
            className="border-0"
            imgClassName="group-hover:scale-[1.045]"
          />
        </div>
      </div>

      {/* Project Editorial Copy */}
      <div className={`col-span-6 lg:col-span-5 space-y-3 sm:space-y-6 ${reversed ? 'order-1' : 'order-2'}`}>
        <div className="flex items-center gap-2 sm:gap-3 font-mono text-[9px] sm:text-[11px] uppercase tracking-[0.14em] sm:tracking-[0.2em] text-[var(--text-muted)]">
          <span className="text-[var(--accent)]">PROJECT {project.index}</span>
          <span className="h-px w-4 sm:w-6 bg-[var(--border-strong)]" aria-hidden="true" />
          <span>{project.shortName}</span>
        </div>

        <h3 className="font-display text-sm sm:text-2xl lg:text-3xl font-bold tracking-[-0.025em] leading-[1.12] text-[var(--text-primary)]">
          {project.name}
        </h3>

        <p className="text-[11px] sm:text-sm lg:text-base leading-snug sm:leading-relaxed text-[var(--text-secondary)]">
          {project.description}
        </p>

        {project.isConfigurableNote && (
          <p className="font-mono text-[11px] text-[var(--text-muted)] border-l-2 border-[var(--accent)] pl-3">
            {project.isConfigurableNote}
          </p>
        )}

        {/* Focus areas */}
        <div>
          <p className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
            Key Focus
          </p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs sm:text-sm text-[var(--text-secondary)]">
            {project.focusAreas.map((area) => (
              <li key={area} className="flex items-center gap-2">
                <span className="h-1 w-1 shrink-0 rounded-full bg-[var(--accent)]" aria-hidden="true" />
                <span>{area}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Technology stack */}
        <div>
          <p className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
            Technology Stack
          </p>
          <ul className="flex flex-wrap gap-2">
            {project.techStack.map((tech) => (
              <li
                key={tech}
                className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-primary)]"
              >
                {tech}
              </li>
            ))}
          </ul>
        </div>

        {/* Actions: disabled cleanly until confirmed URLs are supplied */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          {project.liveUrl ? (
            <Button
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer noopener"
              variant="primary"
              size="sm"
            >
              <span>View Project</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          ) : (
            <Button
              variant="primary"
              size="sm"
              disabled
              aria-disabled="true"
              title="Configure liveUrl in src/data/projects.ts when live deployment is ready"
            >
              <span>View Project (URL Pending)</span>
            </Button>
          )}

          {project.githubUrl ? (
            <Button
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer noopener"
              variant="secondary"
              size="sm"
            >
              <GitHubIcon className="h-3.5 w-3.5" />
              <span>GitHub</span>
            </Button>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              disabled
              aria-disabled="true"
              title="Configure githubUrl in src/data/projects.ts when repository link is ready"
            >
              <GitHubIcon className="h-3.5 w-3.5" />
              <span>GitHub (Pending)</span>
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
