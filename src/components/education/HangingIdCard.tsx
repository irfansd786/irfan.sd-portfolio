import React, { useRef, useEffect, useCallback, useId, useState } from 'react';

// ─── Physics constants ────────────────────────────────────────────────────────
const SPRING_K = 0; // Real pendulum relies on gravity
const DAMPING = 0.92; // Air resistance for smooth natural swing
const GRAVITY = 3000; // Gravity scalar for snappy momentum
const MASS = 1;

interface CardPhysicsState {
  angle: number; // radians from vertical
  vel: number; // angular velocity rad/s
}

export interface HangingIdCardProps {
  children?: React.ReactNode;
  ropeLength?: number;
  ropeColor?: string;
  className?: string;
  name?: string;
  role?: string;
  badgeId?: string;
  avatarSrc?: string;
  accentColor?: string;
}

// ─── SVG Black Lanyard Rope & Metal Lock Clip ─────────────────────────────────
function Lanyard({ length, color }: { length: number; color: string }) {
  const uid = useId().replace(/:/g, '');
  const metalId = `metalDark-${uid}`;
  const hookId = `hookDark-${uid}`;
  const strapId = `strapHighlight-${uid}`;

  const clampY = length;
  const ringY = length + 10;
  const hookY = length + 18;

  return (
    <svg
      width="44"
      height={length + 38}
      viewBox={`0 0 44 ${length + 38}`}
      style={{ display: 'block', margin: '0 auto', overflow: 'visible' }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={metalId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#71717a" />
          <stop offset="35%" stopColor="#27272a" />
          <stop offset="70%" stopColor="#52525b" />
          <stop offset="100%" stopColor="#18181b" />
        </linearGradient>

        <linearGradient id={hookId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#52525b" />
          <stop offset="40%" stopColor="#18181b" />
          <stop offset="100%" stopColor="#3f3f46" />
        </linearGradient>

        <linearGradient id={strapId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.45" />
          <stop offset="25%" stopColor="#ffffff" stopOpacity="0.12" />
          <stop offset="75%" stopColor="#ffffff" stopOpacity="0.05" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.5" />
        </linearGradient>
      </defs>

      {/* Main Lanyard Ribbon Strap */}
      <rect x="12" y="0" width="20" height={clampY + 4} rx="2" fill={color || '#18181b'} />
      <rect x="12" y="0" width="20" height={clampY + 4} rx="2" fill={`url(#${strapId})`} />

      {/* Strap side stitch lines */}
      <line
        x1="13.5"
        y1="0"
        x2="13.5"
        y2={clampY + 4}
        stroke="#ffffff"
        strokeOpacity="0.15"
        strokeWidth="0.75"
        strokeDasharray="3 2"
      />
      <line
        x1="30.5"
        y1="0"
        x2="30.5"
        y2={clampY + 4}
        stroke="#ffffff"
        strokeOpacity="0.15"
        strokeWidth="0.75"
        strokeDasharray="3 2"
      />

      {/* Metallic Ribbon Crimp Clamp */}
      <rect
        x="10"
        y={clampY}
        width="24"
        height="10"
        rx="2.5"
        fill={`url(#${metalId})`}
        stroke="#18181b"
        strokeWidth="0.8"
      />
      <circle cx="13.5" cy={clampY + 5} r="1.3" fill="#a1a1aa" />
      <circle cx="30.5" cy={clampY + 5} r="1.3" fill="#a1a1aa" />

      {/* Swivel Ring Loop */}
      <path
        d={`M 15 ${clampY + 9} C 15 ${ringY + 6}, 29 ${ringY + 6}, 29 ${clampY + 9}`}
        fill="none"
        stroke={`url(#${metalId})`}
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Swivel Joint */}
      <rect x="19" y={ringY + 2} width="6" height="6" rx="1" fill={`url(#${metalId})`} />

      {/* Metal Snap Hook / Lock Clip */}
      <path
        d={`M 20 ${ringY + 7} L 20 ${hookY + 6} C 20 ${hookY + 15}, 24 ${hookY + 15}, 24 ${hookY + 6} L 24 ${ringY + 7}`}
        fill="none"
        stroke={`url(#${hookId})`}
        strokeWidth="3.5"
        strokeLinecap="round"
      />

      {/* Spring Clip Latch Lever */}
      <line x1="20.5" y1={hookY + 1} x2="20.5" y2={hookY + 10} stroke="#d4d4d8" strokeWidth="1.2" />
    </svg>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export function HangingIdCard({
  children,
  ropeLength = 110,
  ropeColor = '#18181b',
  className = '',
  name = 'SD. IRFAN',
  role = 'B.Tech CSE (AI)',
  badgeId = '',
  avatarSrc,
  accentColor = '#ea580c',
}: HangingIdCardProps) {
  const physRef = useRef<CardPhysicsState>({ angle: 0, vel: 0 });
  const rafRef = useRef<number | null>(null);
  const prevTimeRef = useRef<number | null>(null);
  const prevAngleRef = useRef<number>(0);
  const isDraggingRef = useRef(false);

  const [angle, setAngle] = useState(0);
  const dragStartX = useRef(0);
  const dragAngle0 = useRef(0);

  const startPhysics = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    prevTimeRef.current = null;

    const step = (now: number) => {
      if (prevTimeRef.current === null) {
        prevTimeRef.current = now;
      }
      const dt = Math.min((now - prevTimeRef.current) / 1000, 0.05);
      prevTimeRef.current = now;

      const s = physRef.current;
      if (!isDraggingRef.current) {
        const L = ropeLength + 100;
        const torque =
          -(GRAVITY / L) * Math.sin(s.angle) -
          (DAMPING / MASS) * s.vel -
          (SPRING_K / MASS) * s.angle;

        s.vel += torque * dt;
        s.angle += s.vel * dt;

        setAngle(s.angle);

        if (Math.abs(s.angle) > 0.001 || Math.abs(s.vel) > 0.001) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          s.angle = 0;
          s.vel = 0;
          setAngle(0);
        }
      } else {
        if (dt > 0) {
          s.vel = (s.angle - prevAngleRef.current) / dt;
        }
        prevAngleRef.current = s.angle;
        rafRef.current = requestAnimationFrame(step);
      }
    };

    rafRef.current = requestAnimationFrame(step);
  }, [ropeLength]);

  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      isDraggingRef.current = true;
      dragStartX.current = e.clientX;
      dragAngle0.current = physRef.current.angle;
      prevAngleRef.current = physRef.current.angle;
      startPhysics();
    },
    [startPhysics]
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isDraggingRef.current) return;
      const dx = e.clientX - dragStartX.current;
      const L = ropeLength + 100;
      const newAngle = dragAngle0.current - dx / L;
      const clamped = Math.max(-1.4, Math.min(1.4, newAngle));
      physRef.current.angle = clamped;
      setAngle(clamped);
    },
    [ropeLength]
  );

  const onPointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    isDraggingRef.current = false;
  }, []);

  const onCardClick = useCallback(() => {
    if (Math.abs(physRef.current.vel) < 0.1 && Math.abs(physRef.current.angle) < 0.05) {
      physRef.current.vel = 4.0;
      startPhysics();
    }
  }, [startPhysics]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const cardRotateDeg = angle * (180 / Math.PI);

  return (
    <div
      className={`flex flex-col items-center select-none ${className}`}
      style={{ touchAction: 'none' }}
    >
      {/* Ceiling anchor pin */}
      <div className="relative z-10 h-3.5 w-3.5 rounded-full border border-zinc-700 bg-zinc-900 shadow-md" />

      {/* The Pendulum Assembly (Rope + Lock Clip + Card) */}
      <div
        role="button"
        tabIndex={0}
        aria-label={`Interactive ID card for ${name}. Click or drag to swing.`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onCardClick();
          }
        }}
        className="flex cursor-grab flex-col items-center active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-4"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onClick={onCardClick}
        style={{
          transform: `rotate(${cardRotateDeg}deg)`,
          transformOrigin: 'top center',
          willChange: 'transform',
          marginTop: '-6px',
        }}
      >
        {/* Lanyard Rope with Lock Clip */}
        <div style={{ pointerEvents: 'none' }}>
          <Lanyard length={ropeLength} color={ropeColor} />
        </div>

        {/* ID Card */}
        <div
          style={{
            background: 'linear-gradient(170deg, #f8f8f8ff 0%, #f9a20c 55%, #f00d0dff 100%)',
          }}
          className="pointer-events-none relative mt-[-16px] w-72 sm:w-80 overflow-hidden rounded-2xl border-2 border-white shadow-2xl"
        >
          {/* White Top Slot Strip */}
          <div className="relative z-10 flex justify-center border-b border-black/5 bg-white pt-3 pb-2">
            <div className="flex h-3 w-10 items-center justify-center rounded-full border border-zinc-300 bg-zinc-950 shadow-inner">
              <div className="h-1.5 w-7 rounded-full bg-zinc-900 opacity-90" />
            </div>
          </div>

          {children ?? (
            <div className="flex h-full flex-col">
              {/* Integrated Portrait Blended Smoothly Into Light Orange Card */}
              <div className="relative mx-auto h-36 w-full overflow-hidden">
                {avatarSrc ? (
                  <img
                    src={avatarSrc}
                    alt={name}
                    style={{
                      maskImage:
                        'radial-gradient(ellipse 76% 88% at 50% 35%, #000 45%, rgba(0,0,0,0.45) 75%, transparent 100%)',
                      WebkitMaskImage:
                        'radial-gradient(ellipse 76% 88% at 50% 35%, #000 45%, rgba(0,0,0,0.45) 75%, transparent 100%)',
                    }}
                    className="h-full w-full object-cover object-[35%_22%]"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-zinc-800/80">
                    <svg className="h-14 w-14" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                    </svg>
                  </div>
                )}
              </div>

              {/* Card Body */}
              <div className="flex flex-1 flex-col items-center gap-2 px-6 pt-2 pb-6">
                <p className="text-center font-display text-lg font-bold leading-tight text-zinc-950">
                  {name}
                </p>
                <p className="text-center text-xs font-medium text-zinc-700">
                  {role}
                </p>

                <div className="my-2 w-full border-t border-zinc-900/15" />

                {/* Barcode */}
                <div className="flex h-7 items-end gap-[2.5px] px-1">
                  {Array.from({ length: 28 }).map((_, i) => (
                    <div
                      key={i}
                      className="rounded-[1px] bg-zinc-950"
                      style={{
                        width: i % 3 === 0 ? '3.5px' : '1.5px',
                        height: `${50 + Math.sin(i * 1.3) * 35}%`,
                      }}
                    />
                  ))}
                </div>

                {badgeId && (
                  <p
                    className="mt-1 font-mono text-[11px] font-bold tracking-widest"
                    style={{ color: accentColor }}
                  >
                    {badgeId}
                  </p>
                )}

                {/* Status badge */}
                <div className="mt-1.5 rounded-full bg-zinc-950 px-4 py-1 text-[10px] font-bold uppercase tracking-widest text-white">
                  ACTIVE
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Drag hint */}
      <p className="pointer-events-none mt-7 text-[11px] font-medium text-[var(--text-muted)] select-none">
        Drag or click the card
      </p>
    </div>
  );
}

export default HangingIdCard;
