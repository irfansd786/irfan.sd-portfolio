import { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';

interface ImagePlaceholderProps {
  src: string;
  alt: string;
  aspectClass?: string;
  isPlaceholder?: boolean;
  placeholderLabel?: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
}

export function ImagePlaceholder({
  src,
  alt,
  aspectClass = 'aspect-[4/3]',
  isPlaceholder = false,
  placeholderLabel,
  priority = false,
  className = '',
  imgClassName = '',
}: ImagePlaceholderProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative overflow-hidden bg-[var(--bg-secondary)] border border-[var(--border-subtle)] ${aspectClass} ${className}`}
    >
      {!failed ? (
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover object-center transition-transform duration-700 ease-out ${imgClassName}`}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center text-[var(--text-muted)]">
          <ImageIcon className="h-7 w-7 stroke-[1.25]" aria-hidden="true" />
          <p className="font-mono text-[11px] uppercase tracking-[0.18em]">
            {placeholderLabel ?? 'Configurable Image Placeholder'}
          </p>
          <p className="max-w-xs text-xs text-[var(--text-secondary)]">{alt}</p>
        </div>
      )}

      {isPlaceholder && placeholderLabel && (
        <div className="pointer-events-none absolute bottom-3 left-3 z-10 inline-flex items-center gap-2 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/90 px-2.5 py-1 backdrop-blur-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-secondary)]">
            {placeholderLabel}
          </span>
        </div>
      )}
    </div>
  );
}
