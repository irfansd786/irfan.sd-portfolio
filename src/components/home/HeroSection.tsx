import { ArrowUpRight, Mail } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { PERSONAL_INFO } from '../../data/personal';
import type { ResolvedTheme } from '../../hooks/useTheme';
import { SpiralFlipCalendar } from './SpiralFlipCalendar';
import { PullCordSwitch } from './PullCordSwitch';
import { SocialLinks } from './SocialLinks';
import { Button } from '../ui/Button';
import { luxuryEase } from '../../animations/motionVariants';

interface HeroSectionProps {
  theme: ResolvedTheme;
  onToggleTheme: (origin?: { x: number; y: number }) => void;
}

export function HeroSection({ theme, onToggleTheme }: HeroSectionProps) {
  const shouldReduceMotion = useReducedMotion();

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="home"
      className="relative min-h-fit pb-10 sm:min-h-svh sm:pb-24 flex flex-col justify-between overflow-x-clip bg-[var(--bg-primary)]"
    >
      <div className="relative mx-auto w-full max-w-[1440px] flex-1 px-3 pt-2 pb-2 sm:px-10 sm:pt-3 lg:px-14 lg:pt-3 flex items-start">
        {/* Realistic Pull-Cord Bulb Lamp Beside Portrait */}
        <PullCordSwitch theme={theme} onToggleTheme={onToggleTheme} />

        <div className="grid w-full grid-cols-12 items-start gap-2 sm:gap-5 lg:gap-6">
          {/* Left Column: Editorial Headline + Spiral Flip Calendar */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, ease: luxuryEase }}
            className="col-span-7 sm:col-span-6 space-y-2.5 sm:space-y-4 lg:space-y-5 pt-2 pb-4"
          >
            <div className="inline-flex items-center gap-1.5 sm:gap-2.5 font-mono text-[8.5px] sm:text-[10px] lg:text-[11px] uppercase tracking-[0.1em] sm:tracking-[0.2em] text-[var(--text-secondary)]">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" aria-hidden="true" />
              <span>B.Tech CSE (Artificial Intelligence)</span>
            </div>

            <div className="space-y-1 sm:space-y-2">
              <h1 className="font-display text-[1.4rem] sm:text-5xl xl:text-[4rem] font-extrabold tracking-[-0.04em] leading-[1.01] text-[var(--text-primary)]">
                Hi, I am SD. Irfan.
              </h1>
              <p className="font-display text-[1.15rem] sm:text-4xl xl:text-[3.25rem] font-semibold tracking-[-0.03em] leading-[1.05] text-[var(--text-muted)]">
                I am a
              </p>

              <div className="pt-1 sm:pt-2 w-[285px] sm:w-full origin-top-left scale-[0.64] sm:scale-90 lg:scale-100 -mb-9 sm:-mb-2 lg:mb-0">
                <SpiralFlipCalendar items={PERSONAL_INFO.roles} />
              </div>
            </div>

            <p className="max-w-xl pt-1 sm:pt-2 text-[11px] sm:text-base lg:text-lg leading-snug sm:leading-relaxed text-[var(--text-secondary)]">
              {PERSONAL_INFO.heroIntro}
            </p>

            <div className="flex flex-wrap items-center gap-2 sm:gap-4 pt-1">
              <Button
                variant="primary"
                size="lg"
                onClick={() => scrollTo('projects')}
                className="!px-2.5 !py-1.5 !text-[9px] sm:!px-6 sm:!py-3 sm:!text-xs"
              >
                <span>View My Work</span>
                <ArrowUpRight className="h-3 w-3 sm:h-4 sm:w-4" aria-hidden="true" />
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => scrollTo('contact')}
                className="!px-2.5 !py-1.5 !text-[9px] sm:!px-6 sm:!py-3 sm:!text-xs"
              >
                <Mail className="h-3 w-3 sm:h-4 sm:w-4" aria-hidden="true" />
                <span>Contact Me</span>
              </Button>
            </div>

            <div className="pt-1 sm:pt-2 origin-left scale-90 sm:scale-100">
              <SocialLinks />
            </div>
          </motion.div>

          {/* Right Column: Large Portrait Filling Right Side Seamlessly */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.95, ease: luxuryEase, delay: 0.12 }}
            className="col-span-5 sm:col-span-6 flex items-start justify-end -mr-1 pr-3 sm:mr-0 sm:pr-10 lg:pr-12 pt-6 sm:pt-0 lg:-mt-16 xl:-mt-20"
          >
            <div
              style={{
                maskImage: 'linear-gradient(to bottom, #000 80%, rgba(0,0,0,0.45) 93%, transparent 100%)',
                WebkitMaskImage:
                  'linear-gradient(to bottom, #000 80%, rgba(0,0,0,0.45) 93%, transparent 100%)',
              }}
              className="relative w-full max-w-[240px] sm:max-w-[440px] lg:max-w-[580px] xl:max-w-[620px]"
            >
              <img
                src={PERSONAL_INFO.heroPortrait.src}
                alt={PERSONAL_INFO.heroPortrait.alt}
                loading="eager"
                decoding="sync"
                className="block h-auto w-full object-contain object-bottom select-none"
              />
            </div>
          </motion.div>
        </div>
      </div>

    </section>
  );
}
