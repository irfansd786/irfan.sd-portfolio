interface SectionHeadingProps {
  index?: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'left',
}: SectionHeadingProps) {
  return (
    <div
      className={`gsap-reveal mb-8 md:mb-10 ${
        align === 'center' ? 'text-center mx-auto max-w-2xl' : 'max-w-3xl'
      }`}
    >
      {eyebrow && (
        <div
          className={`flex items-center gap-3 mb-3 font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--text-muted)] ${
            align === 'center' ? 'justify-center' : ''
          }`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
          <span>{eyebrow}</span>
        </div>
      )}

      <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-[-0.03em] text-[var(--text-primary)] leading-[1.04]">
        {title}
      </h2>

      {subtitle && (
        <p className="mt-4 text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-2xl">
          {subtitle}
        </p>
      )}
    </div>
  );
}
