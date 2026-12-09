import { CreditCard } from 'lucide-react';

/**
 * Reusable reserved container for SD. Irfan's future interactive ID Card component.
 * Replace this component's internals when your custom ID card is ready.
 */
export function IDCardPlaceholder() {
  return (
    <div
      aria-label="Reserved area for ID Card component"
      className="gsap-reveal relative flex min-h-[380px] sm:min-h-[440px] w-full flex-col items-center justify-center overflow-hidden rounded-sm border border-dashed border-[var(--border-strong)] bg-[var(--bg-secondary)]/55 p-8 text-center"
    >
      {/* Subtle architectural corner markers */}
      <span aria-hidden="true" className="absolute top-3 left-3 h-3 w-3 border-t border-l border-[var(--text-muted)]/60" />
      <span aria-hidden="true" className="absolute top-3 right-3 h-3 w-3 border-t border-r border-[var(--text-muted)]/60" />
      <span aria-hidden="true" className="absolute bottom-3 left-3 h-3 w-3 border-b border-l border-[var(--text-muted)]/60" />
      <span aria-hidden="true" className="absolute bottom-3 right-3 h-3 w-3 border-b border-r border-[var(--text-muted)]/60" />

      <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)] mb-5">
        <CreditCard className="h-6 w-6 stroke-[1.35]" aria-hidden="true" />
      </div>

      <p className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--text-primary)]">
        ID CARD COMPONENT — COMING SOON
      </p>
      <p className="mt-2.5 max-w-xs text-xs leading-relaxed text-[var(--text-muted)]">
        Dedicated slot reserved in{' '}
        <code className="font-mono text-[var(--text-secondary)]">
          src/components/education/IDCardPlaceholder.tsx
        </code>
      </p>
    </div>
  );
}
