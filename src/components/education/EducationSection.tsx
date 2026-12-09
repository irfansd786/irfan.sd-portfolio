import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '../../animations/gsap';
import { ASSET_PATHS } from '../../data/assets';
import { EDUCATION_ENTRIES } from '../../data/education';
import { SectionHeading } from '../ui/SectionHeading';
import { HangingIdCard } from './HangingIdCard';

// Tall multi-curve S-wave path guiding from Education 01 -> 02 -> 03 across viewport frames
const CURVED_ZIGZAG_PATH = [
  'M 155 80',
  // Winding curves from 01 (left) to 02 (right)
  'C 155 190, 25 220, 95 295',
  'C 165 370, 515 310, 445 550',
  // Winding curves from 02 (right) to 03 (left)
  'C 400 680, 565 710, 475 795',
  'C 380 885, 95 815, 155 1020',
].join(' ');

export function EducationSection() {
  const zigzagWrapRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const wrap = zigzagWrapRef.current;
    const path = pathRef.current;
    if (!wrap || !path) return;

    const length = path.getTotalLength();
    gsap.set(path, {
      strokeDasharray: length,
      strokeDashoffset: length,
    });

    const ctx = gsap.context(() => {
      // Draw the curved path all the way from 01 -> 02 -> 03 as the user scrolls through the frames
      gsap.to(path, {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: wrap,
          start: 'top 62%',
          end: 'bottom 88%',
          scrub: 0.35,
        },
      });

      // Reveal each education card one by one as the line leads into its frame
      gsap.utils.toArray<HTMLElement>('.edu-card').forEach((card) => {
        gsap.fromTo(
          card,
          { opacity: 0, y: 40, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.75,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: card,
              start: 'top 78%',
              once: true,
            },
          }
        );
      });
    }, wrap);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="education"
      className="relative pt-14 pb-20 sm:pt-32 sm:pb-40"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10 lg:px-14">
        <SectionHeading title="MY EDUCATION" />

        <div className="grid grid-cols-12 items-start gap-3 sm:gap-10 lg:gap-12">
          {/* Left Side: One-Per-Frame Winding Curved Education Journey */}
          <div ref={zigzagWrapRef} className="col-span-7 relative">
            {/* Multi-Curve Winding SVG Connector */}
            <svg
              aria-hidden="true"
              viewBox="0 0 600 1100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 z-0 block h-full w-full"
            >
              {/* Base muted curve track */}
              <path
                d={CURVED_ZIGZAG_PATH}
                fill="none"
                stroke="var(--border-subtle)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray="6 6"
              />
              {/* Animated solid orange curve */}
              <path
                ref={pathRef}
                d={CURVED_ZIGZAG_PATH}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="3"
                strokeLinecap="round"
              />
              {/* Waypoint nodes */}
              <circle cx="155" cy="80" r="6" fill="var(--accent)" />
              <circle cx="445" cy="550" r="6" fill="var(--accent)" />
              <circle cx="155" cy="1020" r="6" fill="var(--accent)" />
            </svg>

            <ol className="relative z-10 flex flex-col gap-20 sm:gap-44 lg:gap-56 py-4">
              {EDUCATION_ENTRIES.map((entry, idx) => {
                const isRight = idx % 2 === 1;
                return (
                  <li
                    key={entry.index}
                    className={`edu-card group relative w-[84%] sm:w-[72%] rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 sm:p-6 lg:p-8 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--accent)] ${
                      isRight ? 'ml-auto' : 'mr-auto'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 mb-2 sm:mb-3">
                      <span className="inline-flex items-center gap-1.5 sm:gap-2 font-mono text-[8.5px] sm:text-[11px] uppercase tracking-[0.14em] sm:tracking-[0.2em] text-[var(--accent)]">
                        <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
                        EDUCATION {entry.index}
                      </span>
                      <span className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-1.5 py-0.5 sm:px-2.5 sm:py-1 font-mono text-[8.5px] sm:text-[11px] text-[var(--text-primary)]">
                        {entry.periodOrScore}
                      </span>
                    </div>

                    <h3 className="font-display text-xs sm:text-xl lg:text-2xl font-bold tracking-[-0.02em] text-[var(--text-primary)]">
                      {entry.institution}
                    </h3>

                    <p className="mt-1 sm:mt-2 text-[10px] sm:text-sm lg:text-base leading-snug sm:leading-relaxed text-[var(--text-secondary)]">
                      {entry.credential}
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Right Side: Fixed/Sticky Hanging ID Card Across All 3 Education Frames */}
          <div className="col-span-5 flex items-start justify-center sticky top-20 sm:top-24">
            <div className="origin-top scale-[0.52] sm:scale-85 lg:scale-100">
              <HangingIdCard
                name="SD. IRFAN"
                role="B.Tech CSE (AI) · 2024–2028"
                avatarSrc={ASSET_PATHS.portraits.idCardAvatar}
                accentColor="#ea580c"
                ropeLength={90}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
