import { useEffect, useMemo, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../animations/gsap';

export type PipMood =
  | 'idle'
  | 'read'
  | 'happy'
  | 'error'
  | 'star'
  | 'checking'
  | 'success'
  | 'sleepy';

interface PipCompanionProps {
  mood: PipMood;
  /** 0..1 horizontal reading progress when typing */
  readProgress: number;
  /** Increments on each keystroke to trigger a subtle hop */
  keyTick: number;
  /** Increments when an email error triggers a head-shake */
  shakeTick: number;
  /** Normalized cursor offset relative to the form (-1..1) */
  cursorOffset: { x: number; y: number };
}

const COLS = 26;
const ROWS = 12;

type DotMatrix = number[][]; // 0..1 intensity

function createEmptyMatrix(): DotMatrix {
  return Array.from({ length: ROWS }, () => Array<number>(COLS).fill(0));
}

function setDot(m: DotMatrix, r: number, c: number, val = 1) {
  if (r >= 0 && r < ROWS && c >= 0 && c < COLS) {
    m[r][c] = Math.max(m[r][c], val);
  }
}

function drawGlyph(m: DotMatrix, rows: string[], top: number, left: number) {
  for (let r = 0; r < rows.length; r++) {
    const line = rows[r];
    for (let c = 0; c < line.length; c++) {
      if (line[c] === '#') setDot(m, top + r, left + c, 1);
      else if (line[c] === '+') setDot(m, top + r, left + c, 0.55);
    }
  }
}

// Happy arched eyes matching the reference screenshot (^^)
const HAPPY_EYE = [
  '..###..',
  '.#####.',
  '##...##',
  '#.....#',
];

// Cross error eyes (X)
const CROSS_EYE = [
  '#...#',
  '.#.#.',
  '..#..',
  '.#.#.',
  '#...#',
];

// Star eyes (★)
const STAR_EYE = [
  '..#..',
  '..#..',
  '#####',
  '.###.',
  '.#.#.',
];

// Heart eyes (♥)
const HEART_EYE = [
  '.#.#.',
  '#####',
  '#####',
  '.###.',
  '..#..',
];

// Sleepy half-closed eyes
const SLEEPY_EYE = [
  '.....',
  '.....',
  '#####',
  '.###.',
];

// Narrow reading eye
const READ_EYE = [
  '.###.',
  '#####',
  '.###.',
];

// Blink eye
const BLINK_EYE = [
  '#####',
];

function buildFaceMatrix(
  mood: PipMood,
  lookX: number,
  lookY: number,
  blink: boolean,
  ringStep: number
): DotMatrix {
  const m = createEmptyMatrix();

  if (mood === 'checking') {
    // Perimeter dots chasing around Pip's face visor
    const path: [number, number][] = [];
    for (let c = 2; c <= COLS - 3; c++) path.push([1, c]);
    for (let r = 2; r <= ROWS - 2; r++) path.push([r, COLS - 3]);
    for (let c = COLS - 4; c >= 2; c--) path.push([ROWS - 2, c]);
    for (let r = ROWS - 3; r >= 2; r--) path.push([r, 2]);
    const len = path.length;
    for (let k = 0; k < 10; k++) {
      const idx = (ringStep - k + len * 4) % len;
      const [pr, pc] = path[idx];
      setDot(m, pr, pc, 1 - k * 0.09);
    }
    // Subtle calm dot eyes inside ring
    drawGlyph(m, READ_EYE, 4, 6);
    drawGlyph(m, READ_EYE, 4, 15);
    return m;
  }

  if (blink && mood !== 'error' && mood !== 'success') {
    drawGlyph(m, BLINK_EYE, 6, 5);
    drawGlyph(m, BLINK_EYE, 6, 16);
    return m;
  }

  if (mood === 'happy') {
    drawGlyph(m, HAPPY_EYE, 4, 4);
    drawGlyph(m, HAPPY_EYE, 4, 15);
    return m;
  }

  if (mood === 'error') {
    drawGlyph(m, CROSS_EYE, 3, 5);
    drawGlyph(m, CROSS_EYE, 3, 16);
    return m;
  }

  if (mood === 'star') {
    drawGlyph(m, STAR_EYE, 3, 5);
    drawGlyph(m, STAR_EYE, 3, 16);
    return m;
  }

  if (mood === 'success') {
    drawGlyph(m, HEART_EYE, 3, 5);
    drawGlyph(m, HEART_EYE, 3, 16);
    return m;
  }

  if (mood === 'sleepy') {
    drawGlyph(m, SLEEPY_EYE, 5, 5);
    drawGlyph(m, SLEEPY_EYE, 5, 16);
    return m;
  }

  if (mood === 'read') {
    const ox = Math.round(lookX * 2);
    const oy = Math.round(lookY * 1);
    drawGlyph(m, READ_EYE, 5 + oy, 5 + ox);
    drawGlyph(m, READ_EYE, 5 + oy, 16 + ox);
    return m;
  }

  // Default 'idle' follow-cursor dot eyes (4x5 rounded glowing eyes)
  const ox = Math.round(lookX * 2.2);
  const oy = Math.round(lookY * 1.4);
  const IDLE_EYE = [
    '.##.',
    '####',
    '####',
    '####',
    '.##.',
  ];
  drawGlyph(m, IDLE_EYE, 3 + oy, 6 + ox);
  drawGlyph(m, IDLE_EYE, 3 + oy, 16 + ox);
  return m;
}

export function PipCompanion({
  mood,
  readProgress,
  keyTick,
  shakeTick,
  cursorOffset,
}: PipCompanionProps) {
  const reduceMotion = useMemo(() => prefersReducedMotion(), []);
  const [blink, setBlink] = useState(false);
  const [ringStep, setRingStep] = useState(0);
  const [hopOffset, setHopOffset] = useState(0);
  const [shakePhase, setShakePhase] = useState(0);
  const [nodOffset, setNodOffset] = useState(0);

  const prevMoodRef = useRef<PipMood>(mood);

  // Periodic natural eye blink when idle/happy
  useEffect(() => {
    if (reduceMotion) return;
    let blinkTimer = 0;
    const scheduleBlink = () => {
      const delay = 2600 + Math.random() * 2400;
      blinkTimer = window.setTimeout(() => {
        setBlink(true);
        window.setTimeout(() => {
          setBlink(false);
          scheduleBlink();
        }, 120);
      }, delay);
    };
    scheduleBlink();
    return () => window.clearTimeout(blinkTimer);
  }, [reduceMotion]);

  // Chasing loading ring around visor when submitting
  useEffect(() => {
    if (mood !== 'checking' || reduceMotion) return;
    const id = window.setInterval(() => {
      setRingStep((s) => (s + 1) % 64);
    }, 36);
    return () => window.clearInterval(id);
  }, [mood, reduceMotion]);

  // Subtle keystroke hop
  useEffect(() => {
    if (keyTick === 0 || reduceMotion) return;
    let resetTimer = 0;
    const rafId = requestAnimationFrame(() => {
      setHopOffset(-5);
      resetTimer = window.setTimeout(() => setHopOffset(0), 110);
    });
    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(resetTimer);
    };
  }, [keyTick, reduceMotion]);

  // Head shake "no" on email missing domain / error
  useEffect(() => {
    if (shakeTick === 0 || reduceMotion) return;
    const steps = [-8, 8, -6, 5, -3, 0];
    const timers: number[] = [];
    steps.forEach((deg, idx) => {
      timers.push(window.setTimeout(() => setShakePhase(deg), idx * 60));
    });
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [shakeTick, reduceMotion]);

  // Happy nod when transitioning into 'happy'
  useEffect(() => {
    const prev = prevMoodRef.current;
    prevMoodRef.current = mood;
    if (mood === 'happy' && prev !== 'happy' && !reduceMotion) {
      let resetTimer = 0;
      const rafId = requestAnimationFrame(() => {
        setNodOffset(6);
        resetTimer = window.setTimeout(() => setNodOffset(0), 220);
      });
      return () => {
        cancelAnimationFrame(rafId);
        window.clearTimeout(resetTimer);
      };
    }
  }, [mood, reduceMotion]);

  const lookX = mood === 'read' ? readProgress * 2 - 1 : cursorOffset.x;
  const lookY = mood === 'read' ? 0.65 : cursorOffset.y;

  const matrix = useMemo(
    () => buildFaceMatrix(mood, lookX, lookY, blink, ringStep),
    [mood, lookX, lookY, blink, ringStep]
  );

  // LED color + accent glow for antenna & ears
  let ledColor = '#e2f1ff';
  let accentGlow = '#7dd3fc';
  let antennaColor = '#ffffff';
  if (mood === 'error') {
    ledColor = '#ff5a5f';
    accentGlow = '#ff3b30';
    antennaColor = '#ff5a5f';
  } else if (mood === 'star') {
    ledColor = '#fde047';
    accentGlow = '#34d399';
    antennaColor = '#4ade80';
  } else if (mood === 'success') {
    ledColor = '#ff6b9d';
    accentGlow = '#4ade80';
    antennaColor = '#4ade80';
  } else if (mood === 'checking') {
    ledColor = '#93c5fd';
    accentGlow = '#38bdf8';
    antennaColor = '#7dd3fc';
  } else if (mood === 'sleepy') {
    ledColor = '#94a3b8';
    accentGlow = '#64748b';
    antennaColor = '#cbd5e1';
  }

  // Body / head motion transforms
  const leanX = reduceMotion ? 0 : cursorOffset.x * 5;
  const leanRot = reduceMotion ? 0 : cursorOffset.x * 4 + shakePhase;
  let verticalY = hopOffset + nodOffset;
  let scaleX = 1;
  let scaleY = 1;
  if (!reduceMotion) {
    if (mood === 'star') verticalY -= 6;
    else if (mood === 'sleepy') verticalY += 12;
    else if (mood === 'success') {
      verticalY -= 10;
      scaleX = 1.05;
      scaleY = 0.94;
    }
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative z-20 mx-auto -mb-[26px] flex w-[230px] select-none justify-center sm:w-[250px] lg:absolute lg:-top-[124px] lg:left-1/2 lg:mb-0 lg:-translate-x-1/2"
    >
      <svg
        viewBox="0 0 260 156"
        className="h-auto w-full overflow-visible drop-shadow-[0_14px_24px_rgba(0,0,0,0.16)]"
      >
        <defs>
          <radialGradient id="pipShell" cx="42%" cy="28%" r="68%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="68%" stopColor="#f1f3f7" />
            <stop offset="100%" stopColor="#cfd5e0" />
          </radialGradient>
          <radialGradient id="pipHand" cx="38%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="75%" stopColor="#eceff5" />
            <stop offset="100%" stopColor="#c5ccd8" />
          </radialGradient>
          <linearGradient id="pipVisor" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#171922" />
            <stop offset="100%" stopColor="#090a0f" />
          </linearGradient>
          <radialGradient id="pipAntennaGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={accentGlow} stopOpacity="0.85" />
            <stop offset="100%" stopColor={accentGlow} stopOpacity="0" />
          </radialGradient>
          <filter id="pipLedGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="1.6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Animated Upper Body + Head */}
        <g
          style={{
            transform: `translate(${leanX}px, ${verticalY}px) rotate(${leanRot}deg) scale(${scaleX}, ${scaleY})`,
            transformOrigin: '130px 128px',
            transition:
              shakePhase !== 0
                ? 'transform 60ms linear'
                : 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* Antenna Glow Halo + Stem + Ball */}
          <circle cx="144" cy="18" r="20" fill="url(#pipAntennaGlow)" />
          <line x1="134" y1="42" x2="143" y2="20" stroke="#181920" strokeWidth="3.5" strokeLinecap="round" />
          <circle
            cx="144"
            cy="18"
            r="8.5"
            fill={antennaColor}
            stroke={accentGlow}
            strokeWidth="1.5"
            style={{ transition: 'fill 220ms ease, stroke 220ms ease' }}
          />

          {/* Celebratory Ink Accent Ticks on Success / Happy */}
          {(mood === 'success' || mood === 'happy') && (
            <g stroke="var(--text-primary)" strokeWidth="2.8" strokeLinecap="round" opacity="0.85">
              <line x1="205" y1="52" x2="213" y2="41" />
              <line x1="215" y1="62" x2="227" y2="57" />
            </g>
          )}

          {/* Shoulders / Neck */}
          <ellipse cx="130" cy="136" rx="54" ry="20" fill="#d4dae4" />
          <rect x="114" y="116" width="32" height="18" rx="8" fill="#1b1d26" />

          {/* Left & Right Ear Cups */}
          <g>
            <rect x="44" y="70" width="22" height="36" rx="11" fill="url(#pipShell)" />
            <ellipse
              cx="48"
              cy="88"
              rx="6"
              ry="14"
              fill="#11131b"
              stroke={accentGlow}
              strokeWidth="2.2"
              style={{ transition: 'stroke 220ms ease' }}
            />
            <rect x="194" y="70" width="22" height="36" rx="11" fill="url(#pipShell)" />
            <ellipse
              cx="212"
              cy="88"
              rx="6"
              ry="14"
              fill="#11131b"
              stroke={accentGlow}
              strokeWidth="2.2"
              style={{ transition: 'stroke 220ms ease' }}
            />
          </g>

          {/* Main Rounded White Head Shell */}
          <rect x="56" y="40" width="148" height="90" rx="44" fill="url(#pipShell)" />
          {/* Subtle top specular highlight */}
          <path
            d="M 86 48 Q 130 41 174 48"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.85"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Dark Rounded LED-Matrix Visor */}
          <rect
            x="70"
            y="54"
            width="120"
            height="64"
            rx="26"
            fill="url(#pipVisor)"
            stroke="#2a2d3a"
            strokeWidth="2"
          />
          {/* Subtle visor glass sheen */}
          <path
            d="M 86 60 Q 130 56 174 60"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.14"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* 26x12 Dot-Matrix LED Face */}
          <g filter="url(#pipLedGlow)">
            {matrix.map((row, rIdx) =>
              row.map((alpha, cIdx) => {
                const cx = 79 + cIdx * 4.05;
                const cy = 62.5 + rIdx * 4.25;
                return (
                  <circle
                    key={`${rIdx}-${cIdx}`}
                    cx={cx}
                    cy={cy}
                    r={alpha > 0 ? 1.45 : 1.05}
                    fill={alpha > 0 ? ledColor : '#1f2330'}
                    opacity={alpha > 0 ? alpha : 0.35}
                    style={{
                      transition: 'opacity 140ms ease, fill 180ms ease',
                    }}
                  />
                );
              })
            )}
          </g>
        </g>

        {/* Left & Right Gripping Hands Resting on the Card Rim */}
        <g>
          {/* Left Wrist & Hand */}
          <rect x="30" y="120" width="22" height="18" rx="8" fill="#181a22" />
          <rect x="16" y="122" width="46" height="24" rx="12" fill="url(#pipHand)" stroke="#d5dbe5" strokeWidth="1" />
          <line x1="30" y1="126" x2="30" y2="144" stroke="#c3cad6" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="42" y1="126" x2="42" y2="144" stroke="#c3cad6" strokeWidth="1.5" strokeLinecap="round" />

          {/* Right Wrist & Hand */}
          <rect x="208" y="120" width="22" height="18" rx="8" fill="#181a22" />
          <rect x="198" y="122" width="46" height="24" rx="12" fill="url(#pipHand)" stroke="#d5dbe5" strokeWidth="1" />
          <line x1="218" y1="126" x2="218" y2="144" stroke="#c3cad6" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="230" y1="126" x2="230" y2="144" stroke="#c3cad6" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
}
