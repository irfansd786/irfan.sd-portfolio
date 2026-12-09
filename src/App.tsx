import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { MotionConfig } from 'framer-motion';
import { gsap, prefersReducedMotion, ScrollTrigger } from './animations/gsap';
import { useTheme } from './hooks/useTheme';
import { useActiveSection } from './hooks/useActiveSection';
import { IntroScreen } from './components/intro/IntroScreen';
import { CustomCursor } from './components/layout/CustomCursor';
import { runVenomThemeTransition } from './components/layout/VenomThemeTransition';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { HeroSection } from './components/home/HeroSection';
import { AboutSection } from './components/about/AboutSection';
import { EducationSection } from './components/education/EducationSection';
import { SkillsSection } from './components/skills/SkillsSection';
import { ProjectsSection } from './components/projects/ProjectsSection';
import { CertificatesSection } from './components/certificates/CertificatesSection';
import { AchievementsSection } from './components/achievements/AchievementsSection';
import { ContactSection } from './components/contact/ContactSection';

const INTRO_SESSION_KEY = 'portfolio-intro-seen';

function getInitialIntroVisible(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return sessionStorage.getItem(INTRO_SESSION_KEY) !== 'true';
  } catch {
    return true;
  }
}

export function App() {
  const [introVisible, setIntroVisible] = useState<boolean>(() => getInitialIntroVisible());
  const mainRef = useRef<HTMLDivElement>(null);
  const { theme, toggleTheme } = useTheme();
  const activeSection = useActiveSection(!introVisible);

  const handleToggleTheme = useCallback(
    (origin?: { x: number; y: number }) => {
      if (prefersReducedMotion()) {
        toggleTheme();
        return;
      }

      // Entering Dark Mode: reveal dark mode inside slow creeping Venom tendrils from the bulb
      if (theme === 'light') {
        runVenomThemeTransition(
          origin ?? { x: window.innerWidth - 64, y: 220 },
          toggleTheme
        );
        return;
      }

      const doc = document as Document & {
        startViewTransition?: (cb: () => void) => { ready: Promise<void> };
      };

      if (!doc.startViewTransition || !origin) {
        toggleTheme();
        return;
      }

      const endRadius = Math.hypot(
        Math.max(origin.x, window.innerWidth - origin.x),
        Math.max(origin.y, window.innerHeight - origin.y)
      );

      const transition = doc.startViewTransition(() => {
        flushSync(() => {
          toggleTheme();
        });
      });

      transition.ready.then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${origin.x}px ${origin.y}px)`,
              `circle(${endRadius}px at ${origin.x}px ${origin.y}px)`,
            ],
          },
          {
            duration: 950,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)',
          }
        );
      });
    },
    [theme, toggleTheme]
  );

  const handleEnterComplete = useCallback(() => {
    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, 'true');
    } catch {
      // Ignore storage failures
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
    setIntroVisible(false);
  }, []);

  const handleReplayIntro = useCallback(() => {
    try {
      sessionStorage.removeItem(INTRO_SESSION_KEY);
    } catch {
      // Ignore storage failures
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
    setIntroVisible(true);
  }, []);

  useEffect(() => {
    if (introVisible) return;
    if (prefersReducedMotion()) return;

    const root = mainRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.gsap-reveal').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.78,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });

      gsap.utils.toArray<HTMLElement>('.gsap-stagger-group').forEach((group) => {
        const items = group.querySelectorAll('.gsap-stagger-item');
        if (!items.length) return;
        gsap.fromTo(
          items,
          { opacity: 0, y: 22 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            stagger: 0.1,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: group,
              start: 'top 84%',
              once: true,
            },
          }
        );
      });

      gsap.utils.toArray<HTMLElement>('.gsap-image-mask').forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: 'inset(10% 0% 10% 0%)', opacity: 0.25 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            opacity: 1,
            duration: 0.95,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 84%',
              once: true,
            },
          }
        );
      });

      gsap.utils.toArray<HTMLElement>('.gsap-parallax-media').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 18 },
          {
            y: -18,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      });

      gsap.utils.toArray<HTMLElement>('.gsap-timeline-progress').forEach((line) => {
        gsap.fromTo(
          line,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: line.parentElement,
              start: 'top 72%',
              end: 'bottom 68%',
              scrub: true,
            },
          }
        );
      });
    }, root);

    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 250);

    return () => {
      window.clearTimeout(timer);
      ctx.revert();
    };
  }, [introVisible]);

  return (
    <MotionConfig reducedMotion="user">
      <CustomCursor disabled={introVisible} />
      {introVisible && <IntroScreen onEnterComplete={handleEnterComplete} />}

      <div
        ref={mainRef}
        aria-hidden={introVisible ? 'true' : undefined}
        className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]"
      >
        <Navbar
          activeSection={activeSection}
        />

        <main>
          <HeroSection theme={theme} onToggleTheme={handleToggleTheme} />
          <AboutSection />
          <EducationSection />
          <SkillsSection theme={theme} />
          <ProjectsSection />
          <CertificatesSection />
          <AchievementsSection />
          <ContactSection />
        </main>

        <Footer onReplayIntro={handleReplayIntro} />
      </div>
    </MotionConfig>
  );
}

export default App;
