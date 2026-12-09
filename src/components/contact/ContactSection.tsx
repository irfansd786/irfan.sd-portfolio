import { useState } from 'react';
import { ArrowUpRight, Mail, Phone } from 'lucide-react';
import { GitHubIcon, LinkedInIcon } from '../ui/BrandIcons';
import { PERSONAL_INFO } from '../../data/personal';
import { SectionHeading } from '../ui/SectionHeading';
import { ContactForm } from './ContactForm';
import { HolidayCalendar, type ScheduledSlot } from './HolidayCalendar';

export function ContactSection() {
  const { contact } = PERSONAL_INFO;
  const [scheduledSlot, setScheduledSlot] = useState<ScheduledSlot | null>(null);

  return (
    <section
      id="contact"
      className="relative overflow-x-clip py-12 sm:min-h-[calc(100svh-4rem)] sm:py-36 flex flex-col justify-center"
    >
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-10 lg:px-14">
        <SectionHeading
          index="08"
          eyebrow="Get In Touch"
          title="LET'S BUILD SOMETHING TOGETHER"
          subtitle="Pick a date & time on the calendar or send a direct message."
        />

        <div className="grid grid-cols-12 items-start gap-8 lg:gap-12">
          {/* Left Side: Top Calendar, Middle Email & Phone, Bottom Social Icons Only */}
          <div className="col-span-12 min-w-0 lg:col-span-4 space-y-6 flex flex-col items-center lg:items-start">
            {/* Top: Holiday & Schedule Calendar */}
            <div className="flex w-full justify-center lg:justify-start">
              <div className="origin-top scale-[0.88] sm:scale-100 -mb-10 sm:mb-0">
                <HolidayCalendar
                  selectedSchedule={scheduledSlot}
                  onScheduleChange={setScheduledSlot}
                />
              </div>
            </div>

            {/* Middle: Email & Phone */}
            <div className="w-full max-w-[360px] space-y-3">
              <a
                href={`mailto:${contact.email ?? 'irfansd1009@gmail.com'}`}
                className="gsap-reveal group flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3.5 transition-colors hover:border-[var(--accent)]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Mail className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                  <div className="min-w-0">
                    <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
                      Email
                    </span>
                    <span className="block truncate text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {contact.email ?? 'irfansd1009@gmail.com'}
                    </span>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--text-muted)] group-hover:text-[var(--accent)]" aria-hidden="true" />
              </a>

              <a
                href={`tel:${(contact.phone ?? '9346853657').replace(/\s+/g, '')}`}
                className="gsap-reveal group flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3.5 transition-colors hover:border-[var(--accent)]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Phone className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                  <div className="min-w-0">
                    <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
                      Phone
                    </span>
                    <span className="block truncate text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {contact.phone ?? '9346853657'}
                    </span>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--text-muted)] group-hover:text-[var(--accent)]" aria-hidden="true" />
              </a>
            </div>

            {/* Bottom: Social Media Icons Only (No Instagram) */}
            <div className="gsap-reveal flex items-center gap-3 pt-1">
              <a
                href={contact.githubUrl}
                target="_blank"
                rel="noreferrer noopener"
                aria-label="SD. Irfan on GitHub"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <GitHubIcon className="h-5 w-5" />
              </a>

              <a
                href={contact.linkedinUrl}
                target="_blank"
                rel="noreferrer noopener"
                aria-label="SD. Irfan on LinkedIn"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <LinkedInIcon className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Right Side: Pip Companion + Send a Direct Message Box */}
          <div className="col-span-12 min-w-0 lg:col-span-8 pt-6 lg:pt-0">
            <ContactForm
              scheduledSlot={scheduledSlot}
              onClearSchedule={() => setScheduledSlot(null)}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
