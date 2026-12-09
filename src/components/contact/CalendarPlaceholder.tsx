import { Calendar } from 'lucide-react';

/**
 * Dedicated placeholder for SD. Irfan's future scheduling / calendar component.
 * Replace this component when integrating Cal.com, Calendly, or a custom booking widget.
 */
export function CalendarPlaceholder() {
  return (
    <div
      aria-label="Reserved area for scheduling calendar component"
      className="gsap-reveal relative rounded-sm border border-dashed border-[var(--border-strong)] bg-[var(--bg-secondary)]/55 p-6 sm:p-8"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--accent)]">
            RESERVED MODULE
          </p>
          <h3 className="mt-2 font-display text-lg sm:text-xl font-bold tracking-[-0.02em] text-[var(--text-primary)]">
            SCHEDULE A CONVERSATION
          </h3>
        </div>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)]">
          <Calendar className="h-4 w-4 stroke-[1.6]" aria-hidden="true" />
        </div>
      </div>

      <div className="mt-5 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/80 px-4 py-6 text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--text-secondary)]">
          CALENDAR COMPONENT — PLACEHOLDER
        </p>
        <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
          Reserved slot for future calendar integration in{' '}
          <code className="font-mono text-[var(--text-secondary)]">
            src/components/contact/CalendarPlaceholder.tsx
          </code>
          .
        </p>
      </div>
    </div>
  );
}
