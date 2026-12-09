import { ArrowUp, RotateCcw } from 'lucide-react';
import { NAV_ITEMS, PERSONAL_INFO, type SectionId } from '../../data/personal';
import { GitHubIcon, InstagramIcon, LinkedInIcon } from '../ui/BrandIcons';

interface FooterProps {
  onReplayIntro: () => void;
}

const CURRENT_YEAR = new Date().getFullYear();

export function Footer({ onReplayIntro }: FooterProps) {
  const currentYear = CURRENT_YEAR;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSection = (id: SectionId) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-12">
        <div className="grid gap-10 md:grid-cols-12 md:items-start">
          <div className="md:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-[0.04em] text-[var(--text-primary)]">
              <span className="h-2 w-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
              <span>{PERSONAL_INFO.brandName}</span>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
              {PERSONAL_INFO.footerTagline}
            </p>
            <button
              type="button"
              onClick={onReplayIntro}
              className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Replay Intro Screen</span>
            </button>
          </div>

          <div className="md:col-span-4">
            <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
              Navigation
            </p>
            <ul className="grid grid-cols-2 gap-y-2.5 gap-x-6">
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(item.id);
                    }}
                    className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3 flex flex-col items-start md:items-end justify-between gap-6">
            <div>
              <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--text-muted)] md:text-right">
                Connect
              </p>
              <div className="flex items-center gap-4">
                <a
                  href={PERSONAL_INFO.contact.githubUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label="SD. Irfan on GitHub"
                  className="inline-flex h-9 w-9 items-center justify-center text-[var(--text-primary)] transition-transform duration-200 hover:scale-110"
                >
                  <GitHubIcon className="h-5 w-5" />
                </a>
                <a
                  href={PERSONAL_INFO.contact.linkedinUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label="SD. Irfan on LinkedIn"
                  className="inline-flex h-9 w-9 items-center justify-center transition-transform duration-200 hover:scale-110"
                >
                  <LinkedInIcon className="h-5 w-5" />
                </a>
                {PERSONAL_INFO.contact.instagramUrl ? (
                  <a
                    href={PERSONAL_INFO.contact.instagramUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label="SD. Irfan on Instagram"
                    className="inline-flex h-9 w-9 items-center justify-center transition-transform duration-200 hover:scale-110"
                  >
                    <InstagramIcon className="h-5 w-5" />
                  </a>
                ) : (
                  <span
                    title="Instagram URL configurable in src/data/personal.ts"
                    aria-label="Instagram (configurable placeholder)"
                    className="inline-flex h-9 w-9 items-center justify-center opacity-60"
                  >
                    <InstagramIcon className="h-5 w-5" />
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="group inline-flex items-center gap-2 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--text-primary)] transition-colors hover:border-[var(--text-primary)]"
            >
              <span>Back to top</span>
              <ArrowUp
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-[var(--border-subtle)] pt-6 sm:flex-row sm:items-center sm:justify-between font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
          <p>© {currentYear} SD. IRFAN. ALL RIGHTS RESERVED.</p>
          <p>DESIGNED & ENGINEERED BY SD. IRFAN</p>
        </div>
      </div>
    </footer>
  );
}
