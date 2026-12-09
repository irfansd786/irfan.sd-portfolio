import { ACHIEVEMENTS } from '../../data/achievements';
import { SectionHeading } from '../ui/SectionHeading';

export function AchievementsSection() {
  return (
    <section
      id="achievements"
      className="relative py-12 sm:min-h-svh sm:py-14 flex flex-col justify-center"
    >
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="-mb-2">
          <SectionHeading
            index="07"
            eyebrow="Milestones & Hackathons"
            title="ACHIEVEMENTS & RECOGNITION"
          />
        </div>

        <div className="relative pl-8 sm:pl-10">
          <div
            aria-hidden="true"
            className="absolute top-3 bottom-3 left-[9px] w-px bg-[var(--border-subtle)]"
          />

          <ol className="space-y-3.5 sm:space-y-4">
            {ACHIEVEMENTS.map((item) => {
              const isWinner = Boolean(item.highlighted);
              return (
                <li
                  key={item.id}
                  className={`gsap-reveal relative rounded-sm border p-4 sm:p-5 lg:p-6 transition-all duration-300 ${
                    isWinner
                      ? 'border-[var(--inverse-bg)] bg-[var(--inverse-bg)] text-[var(--inverse-text)] shadow-[0_24px_60px_-28px_rgba(0,0,0,0.35)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {/* Timeline node */}
                  <span
                    aria-hidden="true"
                    className={`absolute top-6 -left-[2.2rem] sm:-left-[2.7rem] flex h-[19px] w-[19px] items-center justify-center rounded-full border ${
                      isWinner
                        ? 'border-[var(--accent)] bg-[var(--accent)]'
                        : 'border-[var(--border-strong)] bg-[var(--bg-primary)]'
                    }`}
                  >
                    {!isWinner && <span className="h-2 w-2 rounded-full bg-[var(--text-primary)]" />}
                  </span>

                  <div className="flex flex-row items-center justify-between gap-3 sm:gap-4">
                    <div className="space-y-1.5 max-w-3xl">
                      <div className="flex flex-wrap items-center gap-3">
                        <span
                          className={`inline-flex items-center gap-2 rounded-sm px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.2em] ${
                            isWinner
                              ? 'bg-[var(--accent)] text-white'
                              : 'border border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-primary)]'
                          }`}
                        >
                          <span>{item.badge}</span>
                        </span>
                        <span
                          className={`font-mono text-[11px] uppercase tracking-[0.18em] ${
                            isWinner ? 'opacity-70' : 'text-[var(--text-muted)]'
                          }`}
                        >
                          ACHIEVEMENT {item.index}
                        </span>
                      </div>

                      <h3 className="font-display text-lg sm:text-xl md:text-2xl font-bold tracking-[-0.025em]">
                        {item.title}
                      </h3>

                      {item.description && (
                        <p
                          className={`text-xs sm:text-sm leading-relaxed ${
                            isWinner ? 'opacity-85' : 'text-[var(--text-secondary)]'
                          }`}
                        >
                          {item.description}
                        </p>
                      )}
                    </div>

                    {item.imageSrc && (
                      <div
                        className={`h-24 w-20 sm:h-28 sm:w-24 shrink-0 overflow-hidden rounded-sm border ${
                          isWinner
                            ? 'border-white/20 bg-black/20'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-secondary)]'
                        }`}
                      >
                        <img
                          src={item.imageSrc}
                          alt={item.imageAlt ?? item.title}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover object-center"
                        />
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
