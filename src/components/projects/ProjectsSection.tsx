import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { prefersReducedMotion } from '../../animations/gsap';
import { PROJECTS } from '../../data/projects';
import { GitHubIcon } from '../ui/BrandIcons';
import { Button } from '../ui/Button';
import { ImagePlaceholder } from '../ui/ImagePlaceholder';
import { SectionHeading } from '../ui/SectionHeading';
import {
  FlexCarousel,
  type FlexCarouselHandle,
  type FlexCarouselHitRect,
  type FlexCarouselItem,
} from './FlexCarousel';

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

type RevealPhase = 'idle' | 'opening' | 'open' | 'closing';

export function ProjectsSection() {
  const carouselRef = useRef<FlexCarouselHandle>(null);
  const rafRef = useRef<number | null>(null);
  const maskRadiusRef = useRef(0);

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [openOrigin, setOpenOrigin] = useState<FlexCarouselHitRect | null>(null);
  const [revealPhase, setRevealPhase] = useState<RevealPhase>('idle');
  const [maskRadius, setMaskRadius] = useState(0);

  const carouselItems: FlexCarouselItem[] = useMemo(
    () =>
      PROJECTS.map((project) => ({
        src: project.image.src,
        alt: project.image.alt,
        title: project.shortName,
      })),
    []
  );

  const selectedProject = selectedIndex !== null ? PROJECTS[selectedIndex] ?? null : null;

  const stopAnim = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const runCircleReveal = useCallback(
    (fromRadius: number, toRadius: number, durationMs: number, nextPhase: RevealPhase, onDone?: () => void) => {
      stopAnim();
      if (prefersReducedMotion()) {
        maskRadiusRef.current = toRadius;
        setMaskRadius(toRadius);
        setRevealPhase(nextPhase);
        onDone?.();
        return;
      }

      const start = performance.now();
      maskRadiusRef.current = fromRadius;
      setMaskRadius(fromRadius);

      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / durationMs);
        const eased = easeInOutCubic(progress);
        const currentRadius = fromRadius + (toRadius - fromRadius) * eased;
        maskRadiusRef.current = currentRadius;
        setMaskRadius(currentRadius);

        if (progress < 1) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          rafRef.current = null;
          setRevealPhase(nextPhase);
          onDone?.();
        }
      };

      rafRef.current = requestAnimationFrame(tick);
    },
    [stopAnim]
  );

  useEffect(() => {
    return () => stopAnim();
  }, [stopAnim]);

  const handleSelectProject = useCallback(
    (index: number, rect?: FlexCarouselHitRect) => {
      setOpenOrigin(rect ?? null);
      setSelectedIndex(index);
      setRevealPhase('opening');
      runCircleReveal(0, 155, 1600, 'open');
    },
    [runCircleReveal]
  );

  const handleBack = useCallback(() => {
    if (selectedIndex === null || revealPhase === 'closing') return;
    setRevealPhase('closing');
    runCircleReveal(maskRadiusRef.current, 0, 1050, 'idle', () => {
      setSelectedIndex(null);
      setOpenOrigin(null);
    });
  }, [revealPhase, runCircleReveal, selectedIndex]);

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleBack, selectedIndex]);

  const originPercent =
    openOrigin && openOrigin.stageWidth > 0 && openOrigin.stageHeight > 0
      ? {
          x: Math.max(0, Math.min(100, (openOrigin.x / openOrigin.stageWidth) * 100)),
          y: Math.max(0, Math.min(100, (openOrigin.y / openOrigin.stageHeight) * 100)),
        }
      : { x: 50, y: 50 };

  const circleOrigin = `${originPercent.x.toFixed(2)}% ${originPercent.y.toFixed(2)}%`;

  const maskValue =
    revealPhase === 'opening' || revealPhase === 'closing'
      ? `radial-gradient(circle at ${circleOrigin}, black ${maskRadius.toFixed(2)}%, transparent ${(maskRadius + 1.5).toFixed(2)}%)`
      : undefined;

  return (
    <section
      id="projects"
      className="relative py-12 sm:min-h-svh sm:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            index="05"
            eyebrow="Selected Works"
            title="FEATURED PROJECTS"
            subtitle="Things I've designed, developed, and built."
          />

          <p className="gsap-reveal mb-8 font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--text-muted)] md:mb-10">
            {selectedProject ? 'Click Back to return' : 'Drag freely · Click any project'}
          </p>
        </div>

        {/* Horizontal Editorial Index Strip */}
        <div
          aria-label="Project quick gallery index"
          className="gsap-reveal mb-6 flex flex-wrap gap-2 sm:gap-3 pb-2"
        >
          {PROJECTS.map((project, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={project.id}
                type="button"
                onClick={() => handleSelectProject(idx)}
                aria-pressed={isSelected}
                className={`group shrink-0 rounded-sm border px-3 py-2 sm:px-4 sm:py-3 text-left transition-colors duration-200 ${
                  isSelected
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--accent)]'
                }`}
              >
                <span className="block font-display text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
                  {project.shortName}
                </span>
              </button>
            );
          })}
        </div>

        {/* In-Place Stage: Looping WebGL FlexCarousel OR Seamless Page-Blended Split View */}
        <div className="relative min-h-[340px] w-full sm:min-h-[440px] lg:min-h-[510px]">
          <div
            className={
              selectedProject
                ? 'pointer-events-none absolute inset-x-0 top-0 h-[340px] w-full sm:h-[440px] lg:h-[510px]'
                : 'h-[340px] w-full sm:h-[440px] lg:h-[510px]'
            }
            aria-hidden={selectedProject ? 'true' : undefined}
          >
            <FlexCarousel
              ref={carouselRef}
              items={carouselItems}
              preset="liquid"
              intro="rise"
              cardHeight={0.58}
              gap={18}
              radius={14}
              fit="landscape"
              autoScrollSpeed={85}
              paused={selectedProject !== null}
              captureWheel={false}
              focusOnClick={false}
              captions={true}
              showCount={false}
              ariaLabel="Featured projects interactive carousel"
              onSelect={(index, _item, rect) => handleSelectProject(index, rect)}
            />
          </div>

          {selectedProject && (
            <article
              key={selectedProject.id}
              id={`project-${selectedProject.id}`}
              style={{
                maskImage: maskValue,
                WebkitMaskImage: maskValue,
              }}
              className="relative z-10 min-h-[340px] bg-[var(--bg-primary)] py-4 sm:min-h-[440px] lg:min-h-[510px] lg:py-6"
            >
              {/* Back Button Row */}
              <div className="mb-7 flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
                <button
                  type="button"
                  onClick={handleBack}
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-transparent px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Back</span>
                </button>

                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--accent)]">
                  {selectedProject.shortName}
                </span>
              </div>

              {/* Split View: Image Left + Details Right (blended directly into page) */}
              <div className="grid grid-cols-12 items-center gap-3 sm:gap-8 lg:gap-12">
                {/* Left Side: Project Image */}
                <div className="col-span-6">
                  <div className="overflow-hidden rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
                    <ImagePlaceholder
                      src={selectedProject.image.src}
                      alt={selectedProject.image.alt}
                      aspectClass="aspect-[16/10]"
                      priority={true}
                      className="border-0"
                    />
                  </div>
                </div>

                {/* Right Side: Project Details */}
                <div className="col-span-6 space-y-2.5 sm:space-y-5">
                  <h3 className="font-display text-base sm:text-2xl lg:text-3xl font-bold tracking-[-0.025em] leading-[1.12] text-[var(--text-primary)]">
                    {selectedProject.name}
                  </h3>

                  <p className="text-[11px] sm:text-sm lg:text-base leading-snug sm:leading-relaxed text-[var(--text-secondary)]">
                    {selectedProject.description}
                  </p>

                  {selectedProject.isConfigurableNote && (
                    <p className="border-l-2 border-[var(--accent)] pl-3 font-mono text-[11px] text-[var(--text-muted)]">
                      {selectedProject.isConfigurableNote}
                    </p>
                  )}

                  <div>
                    <p className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
                      Key Focus
                    </p>
                    <ul className="grid grid-cols-1 gap-x-4 gap-y-1.5 text-xs sm:grid-cols-2 sm:text-sm text-[var(--text-secondary)]">
                      {selectedProject.focusAreas.map((area) => (
                        <li key={area} className="flex items-center gap-2">
                          <span className="h-1 w-1 shrink-0 rounded-full bg-[var(--accent)]" aria-hidden="true" />
                          <span>{area}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
                      Technology Stack
                    </p>
                    <ul className="flex flex-wrap gap-2">
                      {selectedProject.techStack.map((tech) => (
                        <li
                          key={tech}
                          className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-primary)]"
                        >
                          {tech}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    {selectedProject.liveUrl ? (
                      <Button
                        href={selectedProject.liveUrl}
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

                    {selectedProject.githubUrl ? (
                      <Button
                        href={selectedProject.githubUrl}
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
              </div>
            </article>
          )}
        </div>
      </div>
    </section>
  );
}
