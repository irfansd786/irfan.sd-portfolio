import { useRef, useState } from 'react';
import type { ResolvedTheme } from '../../hooks/useTheme';

interface PullCordSwitchProps {
  theme: ResolvedTheme;
  onToggleTheme: (origin?: { x: number; y: number }) => void;
}

const BASE_CORD_LENGTH = 215;
const MAX_PULL = 86;
const TRIGGER_THRESHOLD = 42;

export function PullCordSwitch({ theme, onToggleTheme }: PullCordSwitchProps) {
  const isDark = theme === 'dark';
  const bulbRef = useRef<HTMLDivElement>(null);
  const startYRef = useRef(0);
  const draggingRef = useRef(false);
  const triggeredRef = useRef(false);
  const [pullY, setPullY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const fireToggle = () => {
    const rect = bulbRef.current?.getBoundingClientRect();
    if (rect) {
      onToggleTheme({
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      });
    } else {
      onToggleTheme();
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    setIsDragging(true);
    triggeredRef.current = false;
    startYRef.current = e.clientY;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!draggingRef.current) return;
    const delta = Math.max(0, Math.min(MAX_PULL, e.clientY - startYRef.current));
    setPullY(delta);
    if (delta >= TRIGGER_THRESHOLD && !triggeredRef.current) {
      triggeredRef.current = true;
      fireToggle();
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    // Pull-only: releasing without pulling past threshold does not toggle
    draggingRef.current = false;
    setIsDragging(false);
    setPullY(0);
  };

  const cordHeight = BASE_CORD_LENGTH + pullY;

  return (
    <div className="pointer-events-auto absolute top-0 right-1 sm:right-6 lg:right-8 z-30 flex origin-top scale-75 sm:scale-100 flex-col items-center select-none">
      {/* Ceiling brass canopy */}
      <div
        aria-hidden="true"
        className="h-2.5 w-7 rounded-b-md border-x border-b border-zinc-700 bg-gradient-to-b from-zinc-700 to-zinc-900 shadow-sm"
      />

      <button
        type="button"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            fireToggle();
          }
        }}
        aria-label={isDark ? 'Pull lamp wire down to switch to light mode' : 'Pull lamp wire down to switch to dark mode'}
        title="Pull wire down to switch mode"
        style={{ touchAction: 'none' }}
        className="group flex cursor-grab flex-col items-center border-0 bg-transparent px-2 pb-2 pt-0 outline-none active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
      >
        {/* Long Braided Lamp Wire */}
        <div
          style={{
            height: `${cordHeight}px`,
            transition: isDragging ? 'none' : 'height 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}
          className="w-[2px] bg-gradient-to-b from-zinc-600 via-zinc-700 to-zinc-800 dark:from-zinc-400 dark:via-zinc-500 dark:to-zinc-600"
        />

        {/* Realistic Hanging Edison Bulb Lamp */}
        <div
          ref={bulbRef}
          className="relative -mt-0.5 flex flex-col items-center transition-transform duration-200 group-hover:scale-105"
        >
          {/* Ambient warm glow behind bulb in dark mode */}
          {isDark && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-4 h-16 w-16 rounded-full bg-orange-500/35 blur-xl"
            />
          )}

          <svg
            width="40"
            height="62"
            viewBox="0 0 40 62"
            fill="none"
            className="overflow-visible drop-shadow-[0_10px_14px_rgba(0,0,0,0.22)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="brassSocket" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#3f3f46" />
                <stop offset="35%" stopColor="#a1a1aa" />
                <stop offset="70%" stopColor="#52525b" />
                <stop offset="100%" stopColor="#27272a" />
              </linearGradient>
              <radialGradient id="bulbGlassDark" cx="50%" cy="45%" r="55%">
                <stop offset="0%" stopColor="#fff7ed" />
                <stop offset="45%" stopColor="#fdba74" stopOpacity="0.92" />
                <stop offset="85%" stopColor="#ea580c" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#9a3412" stopOpacity="0.35" />
              </radialGradient>
              <radialGradient id="bulbGlassLight" cx="38%" cy="35%" r="60%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                <stop offset="65%" stopColor="#e4e4e7" stopOpacity="0.72" />
                <stop offset="100%" stopColor="#a1a1aa" stopOpacity="0.55" />
              </radialGradient>
            </defs>

            {/* Strain relief cap */}
            <path d="M16 0 H24 L25 5 H15 Z" fill="#18181b" />
            {/* Metallic lamp socket collar */}
            <rect x="13" y="5" width="14" height="11" rx="2" fill="url(#brassSocket)" />
            <line x1="13" y1="8.5" x2="27" y2="8.5" stroke="#18181b" strokeOpacity="0.35" strokeWidth="1" />
            <line x1="13" y1="12" x2="27" y2="12" stroke="#18181b" strokeOpacity="0.35" strokeWidth="1" />

            {/* Screw neck */}
            <rect x="14.5" y="16" width="11" height="4" rx="1" fill="#71717a" />

            {/* Glass Bulb Envelope */}
            <path
              d="M14.5 20 C14.5 24 6 28 6 38 C6 47 12.2 54 20 54 C27.8 54 34 47 34 38 C34 28 25.5 24 25.5 20 Z"
              fill={isDark ? 'url(#bulbGlassDark)' : 'url(#bulbGlassLight)'}
              stroke={isDark ? '#fb923c' : '#71717a'}
              strokeWidth="1.2"
            />

            {/* Internal Tungsten Filament */}
            <path
              d="M16.5 22 L16.5 34 L18.5 38 L20 33.5 L21.5 38 L23.5 34 L23.5 22"
              stroke={isDark ? '#ffffff' : '#52525b'}
              strokeWidth={isDark ? '1.6' : '1.1'}
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Specular Glass Reflection Highlight */}
            <path
              d="M10.5 33 C10 37 11 42 13 45"
              stroke="#ffffff"
              strokeOpacity={isDark ? '0.65' : '0.85'}
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <span className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-[var(--text-muted)] opacity-0 transition-opacity duration-200 group-hover:opacity-100">
          Pull
        </span>
      </button>
    </div>
  );
}
