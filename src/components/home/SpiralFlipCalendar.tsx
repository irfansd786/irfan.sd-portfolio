import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

interface SpiralFlipCalendarProps {
  items: readonly string[];
  intervalMs?: number;
}

const RING_COUNT = 13;

export function SpiralFlipCalendar({
  items,
  intervalMs = 3200,
}: SpiralFlipCalendarProps) {
  const [index, setIndex] = useState(0);
  const [isFlipping, setIsFlipping] = useState(false);
  const [paused, setPaused] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const triggerNext = useCallback(() => {
    if (items.length <= 1) return;
    setIsFlipping(true);
    setIndex((prev) => (prev + 1) % items.length);
  }, [items.length]);

  useEffect(() => {
    if (paused || items.length <= 1) return;
    const timer = window.setInterval(() => {
      triggerNext();
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [intervalMs, items.length, paused, triggerNext]);

  useEffect(() => {
    if (!isFlipping) return;
    const t = window.setTimeout(() => setIsFlipping(false), 780);
    return () => window.clearTimeout(t);
  }, [isFlipping]);

  const currentItem = items[index] ?? '';

  return (
    <div
      className="relative ml-3 sm:ml-6 w-full max-w-[490px] pt-4 select-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <button
        type="button"
        onClick={triggerNext}
        aria-label={`Current role: ${currentItem}. Click to flip to next role.`}
        className="group relative block w-full cursor-pointer text-left outline-none focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-6"
        style={{
          transform: isFlipping && !shouldReduceMotion ? 'rotate(-3.2deg)' : 'rotate(-2deg)',
          transition: 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
          perspective: '1200px',
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Dark 3D Base Pad */}
        <div
          aria-hidden="true"
          className="absolute inset-x-1 top-3 -bottom-2.5 rounded-xl bg-zinc-900 shadow-[0_22px_36px_-14px_rgba(0,0,0,0.34)]"
        />

        {/* Stacked Paper Thickness Layers Underneath */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0.5 top-2 -bottom-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-1 -bottom-0.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
        />

        {/* Static Fixed-Size Base Sheet Revealed Underneath */}
        <div className="relative flex h-[104px] sm:h-[116px] w-full items-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-7 pt-5">
          <span className="w-full truncate font-display text-2xl sm:text-[1.9rem] xl:text-[2.05rem] font-bold tracking-[-0.03em] text-[var(--text-primary)] leading-none">
            {currentItem}
          </span>
        </div>

        {/* Falling Top Paper Sheet (Fixed Size, Upside-to-Downside Drop) */}
        <AnimatePresence initial={false}>
          <motion.div
            key={index}
            initial={
              shouldReduceMotion
                ? { opacity: 0 }
                : {
                    rotateX: 0,
                    rotateZ: 0,
                    y: 0,
                    opacity: 1,
                  }
            }
            animate={
              shouldReduceMotion
                ? { opacity: 1 }
                : {
                    rotateX: 0,
                    rotateZ: 0,
                    y: 0,
                    opacity: 1,
                  }
            }
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : {
                    rotateX: -105,
                    rotateZ: 3.5,
                    y: 52,
                    opacity: 0,
                  }
            }
            transition={{
              duration: shouldReduceMotion ? 0.2 : 0.85,
              ease: [0.32, 0.04, 0.24, 1],
            }}
            style={{
              transformOrigin: 'bottom center',
              backfaceVisibility: 'hidden',
              transformStyle: 'preserve-3d',
            }}
            className="pointer-events-none absolute inset-0 z-10 flex h-[104px] sm:h-[116px] w-full items-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-5 sm:px-7 pt-5 shadow-md"
          >
            <span className="w-full truncate font-display text-xl sm:text-[1.9rem] xl:text-[2.05rem] font-bold tracking-[-0.03em] text-[var(--text-primary)] leading-none">
              {currentItem}
            </span>
          </motion.div>
        </AnimatePresence>

        {/* Spiral Binding Rings + Punched Holes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 -top-2.5 z-20 flex items-center justify-between"
        >
          {Array.from({ length: RING_COUNT }).map((_, i) => (
            <div key={i} className="flex flex-col items-center">
              <div className="h-5 w-2.5 rounded-full border-2 border-zinc-400 bg-gradient-to-b from-zinc-200 via-zinc-400 to-zinc-600 shadow-sm" />
              <div className="-mt-1.5 h-2.5 w-2.5 rounded-full bg-zinc-900 ring-1 ring-black/20" />
            </div>
          ))}
        </div>
      </button>
    </div>
  );
}
