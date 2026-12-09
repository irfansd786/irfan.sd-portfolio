import { ASSET_PATHS } from '../../data/assets';
import { PERSONAL_INFO } from '../../data/personal';
import { FoldText } from './FoldText';
import { ParticlePortraitReveal } from './ParticlePortraitReveal';

const ABOUT_PARAGRAPHS = [
  "Hello! I'm Irfan, a Computer Science Engineering student specializing in Artificial Intelligence. I'm passionate about building modern web applications, creating intuitive user experiences, and exploring the possibilities of AI.",
  'I enjoy transforming ideas into functional digital products, solving real-world problems, and continuously learning new technologies.',
] as const;

export function AboutSection() {
  const { about } = PERSONAL_INFO;

  return (
    <section
      id="about"
      className="relative py-12 sm:min-h-svh sm:pt-28 sm:pb-36 flex flex-col justify-center"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10 lg:px-14">
        {/* Centered FoldText Heading */}
        <div className="mb-6 md:mb-8 text-center mx-auto max-w-2xl">
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-[-0.03em] text-[var(--text-primary)] leading-[1.08]">
            <FoldText
              text={about.heading}
              splitBy="char"
              hinge="top"
              foldStyle="paper"
              duration={0.65}
              stagger={0.045}
              trigger="scroll"
              hoverRefold
            />
          </h2>
        </div>

        <div className="grid grid-cols-12 items-start gap-3 sm:gap-8 lg:gap-10">
          {/* Left on Desktop & Mobile: Cutout Portrait + Orange Brush Aligned Flush With Text */}
          <div className="order-1 col-span-5 -mt-6 sm:-mt-20 lg:-mt-36 xl:-mt-40">
            <ParticlePortraitReveal
              src={about.portrait.src}
              brushSrc={ASSET_PATHS.portraits.aboutBrush}
              alt={about.portrait.alt}
            />
          </div>

          {/* Right Column on Desktop & Mobile: FoldText Narrative + Borderless Pillars */}
          <div className="relative z-10 order-2 col-span-7 space-y-4 sm:space-y-8 pt-1">
            <div className="space-y-2.5 sm:space-y-4 text-[11px] sm:text-[17px] leading-[1.45] sm:leading-[1.7] text-[var(--text-secondary)]">
              {ABOUT_PARAGRAPHS.map((paragraph, pIdx) => (
                <p
                  key={pIdx}
                  className={pIdx === 0 ? 'text-xs sm:text-xl text-[var(--text-primary)] font-medium' : ''}
                >
                  <FoldText
                    text={paragraph}
                    splitBy="word"
                    hinge="top"
                    foldStyle="paper"
                    duration={0.55}
                    stagger={0.025}
                    trigger="scroll"
                    hoverRefold
                    refoldRadius={110}
                    refoldAngle={32}
                  />
                </p>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-x-3 gap-y-3 sm:gap-x-8 sm:gap-y-5 pt-1 sm:pt-2">
              {about.pillars.map((pillar) => (
                <div key={pillar.label}>
                  <p className="mb-1 sm:mb-1.5 flex items-center font-mono text-[8.5px] sm:text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.18em] text-[var(--accent)]">
                    <span className="mr-1.5 sm:mr-2 inline-block h-1 w-1 rounded-full bg-[var(--accent)]" aria-hidden="true" />
                    <FoldText
                      text={pillar.label}
                      splitBy="char"
                      hinge="top"
                      foldStyle="paper"
                      duration={0.5}
                      stagger={0.025}
                      trigger="scroll"
                    />
                  </p>
                  <p className="text-[10px] sm:text-sm leading-snug sm:leading-relaxed text-[var(--text-secondary)]">
                    <FoldText
                      text={pillar.value}
                      splitBy="word"
                      hinge="top"
                      foldStyle="paper"
                      duration={0.5}
                      stagger={0.025}
                      trigger="scroll"
                    />
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
