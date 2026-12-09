import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';
import { prefersReducedMotion } from '../../animations/gsap';
import {
  SKILL_CATEGORIES,
  SLIP_PAPER_PALETTE,
  type SkillPaperStyle,
} from '../../data/skills';
import type { ResolvedTheme } from '../../hooks/useTheme';
import { PaperMoneyGun } from './PaperMoneyGun';

interface SkillItemData extends SkillPaperStyle {
  id: string;
  name: string;
  categoryCode: string;
}

interface TrayEntry {
  skill: SkillItemData;
  arrived: boolean;
}

interface FlyingSlipState {
  uid: number;
  skill: SkillItemData;
  isTwin: boolean;
}

interface SlipPhysics {
  uid: number;
  skill: SkillItemData;
  isTwin: boolean;
  phase: 'fly' | 'glide';
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  flipPhase: number;
  swayPhase: number;
  age: number;
  flightDuration: number;
  glideAge: number;
  glideDuration: number;
  startX: number;
  startY: number;
  startRot: number;
  startFlip: number;
}

interface SkillsSectionProps {
  theme: ResolvedTheme;
}

const FLIGHT_W = 220;
const FLIGHT_H = 84;

function getFlightTitleFontSize(name: string): number {
  if (name.length > 15) return 19;
  if (name.length > 9) return 25;
  return 30;
}

function getTrayTitleFontSize(name: string): number {
  if (name.length > 16) return 12;
  if (name.length > 11) return 13.5;
  return 15;
}

export function SkillsSection({ theme }: SkillsSectionProps) {
  const allSkills: SkillItemData[] = useMemo(() => {
    const items: SkillItemData[] = [];
    let colorIdx = 0;

    SKILL_CATEGORIES.forEach((cat) => {
      cat.skills.forEach((skillName) => {
        const paper = SLIP_PAPER_PALETTE[colorIdx % SLIP_PAPER_PALETTE.length];
        colorIdx++;
        items.push({
          id: `${cat.code}-${skillName}`,
          name: skillName,
          categoryCode: cat.code,
          ...paper,
        });
      });
    });

    return items;
  }, []);

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const muzzleAnchorRef = useRef<HTMLSpanElement>(null);
  const trayRef = useRef<HTMLDivElement>(null);

  const traySlotRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const slipNodeRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const physicsListRef = useRef<SlipPhysics[]>([]);

  const holdDelayTimerRef = useRef<number | null>(null);
  const fireTimerRef = useRef<number | null>(null);
  const burstTimerRef = useRef<number | null>(null);
  const cleanTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  const nextIdxRef = useRef(0);
  const uidCounterRef = useRef(1);
  const knownTrayIdsRef = useRef<Set<string>>(new Set());
  const isPointerInSectionRef = useRef(false);

  const [firing, setFiring] = useState(false);
  const [shotSeq, setShotSeq] = useState(0);
  const [flyingSlips, setFlyingSlips] = useState<FlyingSlipState[]>([]);
  const [trayEntries, setTrayEntries] = useState<TrayEntry[]>([]);
  const [hoppedId, setHoppedId] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string | 'ALL'>('ALL');
  const [cleaningUp, setCleaningUp] = useState(false);

  const markSlipArrived = useCallback((skillId: string, isTwin: boolean) => {
    setTrayEntries((prev) =>
      prev.map((entry) =>
        entry.skill.id === skillId ? { ...entry, arrived: true } : entry
      )
    );

    if (isTwin) {
      setHoppedId(skillId);
      window.setTimeout(() => {
        setHoppedId((curr) => (curr === skillId ? null : curr));
      }, 280);
    }
  }, []);

  const removeFlyingSlip = useCallback((uid: number) => {
    physicsListRef.current = physicsListRef.current.filter((p) => p.uid !== uid);
    slipNodeRefs.current.delete(uid);
    setFlyingSlips((prev) => prev.filter((s) => s.uid !== uid));
  }, []);

  // 60/120fps physics + magnetic tray-glide loop (mutates transform/opacity directly via refs)
  const ensureAnimationLoop = useCallback(() => {
    if (rafRef.current !== null) return;

    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.033, (now - lastTime) / 1000);
      lastTime = now;

      const stageEl = stageRef.current;
      const stageRect = stageEl?.getBoundingClientRect();
      const finished: { uid: number; skillId: string; isTwin: boolean }[] = [];
      const dt60 = dt * 60;

      for (const p of physicsListRef.current) {
        const node = slipNodeRefs.current.get(p.uid);

        if (p.phase === 'fly') {
          p.age += dt;
          if (p.age >= p.flightDuration) {
            p.phase = 'glide';
            p.glideAge = 0;
            p.startX = p.x;
            p.startY = p.y;
            p.startRot = p.rot;
            p.startFlip = Math.sin(p.age * 16 + p.flipPhase) * 55;
          } else {
            p.vx *= Math.pow(0.975, dt60);
            p.vy = Math.min(5, p.vy + 0.28 * dt60);
            const sway = Math.sin(p.age * 9.5 + p.swayPhase) * 1.4;
            p.x += p.vx * dt60 * 1.55 + sway * dt60 * 0.7;
            p.y += p.vy * dt60 * 1.55;
            p.rot += p.vRot * dt60;

            if (node) {
              const flipDeg = Math.sin(p.age * 16 + p.flipPhase) * 55;
              node.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) rotate(${p.rot}deg) perspective(500px) rotateX(${flipDeg}deg)`;
              node.style.opacity = '1';
            }
            continue;
          }
        }

        // Phase 2: Smooth ease-out glide directly onto tray slot
        p.glideAge += dt;
        const rawT = Math.min(1, p.glideAge / p.glideDuration);
        const ease = 1 - Math.pow(1 - rawT, 3);

        let targetX = p.startX;
        let targetY = p.startY;
        let targetScaleX = 0.75;
        let targetScaleY = 0.7;

        const targetEl = traySlotRefs.current.get(p.skill.id);
        if (targetEl && stageRect) {
          const tr = targetEl.getBoundingClientRect();
          targetX = tr.left - stageRect.left + tr.width / 2;
          targetY = tr.top - stageRect.top + tr.height / 2;
          targetScaleX = Math.max(0.45, tr.width / FLIGHT_W);
          targetScaleY = Math.max(0.55, tr.height / FLIGHT_H);
        }

        const curX = p.startX + (targetX - p.startX) * ease;
        const curY = p.startY + (targetY - p.startY) * ease;
        const curRot = p.startRot * (1 - ease);
        const curFlip = p.startFlip * (1 - ease);
        const curScaleX = 1 + (targetScaleX - 1) * ease;
        const curScaleY = 1 + (targetScaleY - 1) * ease;

        if (node) {
          node.style.transform = `translate3d(${curX}px, ${curY}px, 0) rotate(${curRot}deg) perspective(500px) rotateX(${curFlip}deg) scale(${curScaleX}, ${curScaleY})`;
          node.style.opacity = p.isTwin ? String(Math.max(0, 1 - Math.pow(rawT, 1.8))) : '1';
        }

        if (rawT >= 1) {
          finished.push({ uid: p.uid, skillId: p.skill.id, isTwin: p.isTwin });
        }
      }

      if (finished.length > 0) {
        for (const item of finished) {
          markSlipArrived(item.skillId, item.isTwin);
          removeFlyingSlip(item.uid);
        }
      }

      if (physicsListRef.current.length > 0) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [markSlipArrived, removeFlyingSlip]);

  const getMuzzleOrigin = useCallback(() => {
    const stageEl = stageRef.current;
    const muzzleEl = muzzleAnchorRef.current;
    if (!stageEl || !muzzleEl) {
      return { x: 260, y: 180, trayBelow: false };
    }
    const sr = stageEl.getBoundingClientRect();
    const mr = muzzleEl.getBoundingClientRect();
    const tr = trayRef.current?.getBoundingClientRect();

    const originX = mr.left - sr.left + mr.width / 2;
    const originY = mr.top - sr.top + mr.height / 2;
    const trayBelow = tr ? tr.top > mr.bottom - 20 : false;

    return { x: originX, y: originY, trayBelow };
  }, []);

  const fireOneSkill = useCallback(
    (explicitSkill?: SkillItemData) => {
      if (cleanTimerRef.current) {
        window.clearTimeout(cleanTimerRef.current);
        cleanTimerRef.current = null;
        setCleaningUp(false);
      }

      const pool =
        activeCategory === 'ALL'
          ? allSkills
          : allSkills.filter((s) => s.categoryCode === activeCategory);
      if (!pool.length) return;

      const skill = explicitSkill ?? pool[nextIdxRef.current % pool.length];
      if (!explicitSkill) {
        nextIdxRef.current = (nextIdxRef.current + 1) % pool.length;
      }

      setShotSeq((s) => s + 1);

      const isTwin = knownTrayIdsRef.current.has(skill.id);
      const reduceMotion = prefersReducedMotion();

      if (!isTwin) {
        knownTrayIdsRef.current.add(skill.id);
        setTrayEntries((prev) => [
          ...prev,
          { skill, arrived: reduceMotion },
        ]);
      } else if (reduceMotion) {
        markSlipArrived(skill.id, true);
      }

      if (reduceMotion) {
        return;
      }

      const origin = getMuzzleOrigin();
      // Desktop: barrel points down-right (-10 to +28 deg). Mobile stacked: arc right-down toward tray below.
      const angleDeg = origin.trayBelow
        ? 16 + Math.random() * 52
        : -10 + Math.random() * 38;
      const angleRad = angleDeg * (Math.PI / 180);
      const speed = 5.8 + Math.random() * 3.2;

      const uid = uidCounterRef.current++;
      const physics: SlipPhysics = {
        uid,
        skill,
        isTwin,
        phase: 'fly',
        x: origin.x,
        y: origin.y,
        vx: Math.cos(angleRad) * speed,
        vy: Math.sin(angleRad) * speed - (origin.trayBelow ? 0.6 : 1.1),
        rot: (Math.random() - 0.5) * 24,
        vRot: (Math.random() - 0.5) * 5.2,
        flipPhase: Math.random() * Math.PI * 2,
        swayPhase: Math.random() * Math.PI * 2,
        age: 0,
        flightDuration: 0.85 + Math.random() * 0.35,
        glideAge: 0,
        glideDuration: 0.85,
        startX: origin.x,
        startY: origin.y,
        startRot: 0,
        startFlip: 0,
      };

      // Cap simultaneous flying slips to keep stage crisp
      if (physicsListRef.current.length >= 22) {
        const oldest = physicsListRef.current.shift();
        if (oldest) {
          markSlipArrived(oldest.skill.id, oldest.isTwin);
          slipNodeRefs.current.delete(oldest.uid);
          setFlyingSlips((prev) => prev.filter((s) => s.uid !== oldest.uid));
        }
      }

      physicsListRef.current.push(physics);
      setFlyingSlips((prev) => [...prev, { uid, skill, isTwin }]);
      ensureAnimationLoop();
    },
    [
      activeCategory,
      allSkills,
      ensureAnimationLoop,
      getMuzzleOrigin,
      markSlipArrived,
    ]
  );

  const stopContinuousFire = useCallback(() => {
    setFiring(false);
    if (holdDelayTimerRef.current) {
      window.clearTimeout(holdDelayTimerRef.current);
      holdDelayTimerRef.current = null;
    }
    if (fireTimerRef.current) {
      window.clearInterval(fireTimerRef.current);
      fireTimerRef.current = null;
    }
  }, []);

  const startContinuousFire = useCallback(() => {
    stopContinuousFire();
    if (burstTimerRef.current) {
      window.clearInterval(burstTimerRef.current);
      burstTimerRef.current = null;
    }
    setFiring(true);
    fireOneSkill();
    const rate = prefersReducedMotion() ? 240 : 150;
    holdDelayTimerRef.current = window.setTimeout(() => {
      holdDelayTimerRef.current = null;
      fireTimerRef.current = window.setInterval(() => {
        fireOneSkill();
      }, rate);
    }, 175);
  }, [fireOneSkill, stopContinuousFire]);

  const fireCategoryBurst = useCallback(
    (categoryCode: string | 'ALL') => {
      stopContinuousFire();
      if (burstTimerRef.current) {
        window.clearInterval(burstTimerRef.current);
        burstTimerRef.current = null;
      }
      setActiveCategory(categoryCode);

      const pool =
        categoryCode === 'ALL'
          ? allSkills
          : allSkills.filter((s) => s.categoryCode === categoryCode);
      if (!pool.length) return;

      let idx = 0;
      setFiring(true);
      fireOneSkill(pool[idx]);
      idx++;

      const intervalMs = prefersReducedMotion() ? 220 : 185;
      burstTimerRef.current = window.setInterval(() => {
        if (idx >= pool.length) {
          if (burstTimerRef.current) window.clearInterval(burstTimerRef.current);
          burstTimerRef.current = null;
          setFiring(false);
          return;
        }
        fireOneSkill(pool[idx]);
        idx++;
      }, intervalMs);
    },
    [allSkills, fireOneSkill, stopContinuousFire]
  );

  const handleCleanUp = useCallback(() => {
    stopContinuousFire();
    if (burstTimerRef.current) {
      window.clearInterval(burstTimerRef.current);
      burstTimerRef.current = null;
    }

    physicsListRef.current = [];
    slipNodeRefs.current.clear();
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setFlyingSlips([]);

    if (prefersReducedMotion() || trayEntries.length === 0) {
      knownTrayIdsRef.current.clear();
      setTrayEntries([]);
      nextIdxRef.current = 0;
      setCleaningUp(false);
      return;
    }

    setCleaningUp(true);
    cleanTimerRef.current = window.setTimeout(() => {
      knownTrayIdsRef.current.clear();
      setTrayEntries([]);
      nextIdxRef.current = 0;
      setCleaningUp(false);
      cleanTimerRef.current = null;
    }, 220);
  }, [stopContinuousFire, trayEntries.length]);

  // Hold Space to spray when interacting with or focused inside the skills stage
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.repeat) return;
      const activeEl = document.activeElement as HTMLElement | null;
      const tag = activeEl?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      // Let focused non-spray buttons (e.g., category pills, tray slips, clean up) handle Space normally
      if (
        tag === 'BUTTON' &&
        !activeEl?.dataset.sprayTrigger
      ) {
        return;
      }

      const sectionEl = sectionRef.current;
      const focusInside = sectionEl && activeEl ? sectionEl.contains(activeEl) : false;
      if (!focusInside && !isPointerInSectionRef.current) return;

      e.preventDefault();
      startContinuousFire();
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code !== 'Space') return;
      if (fireTimerRef.current !== null || holdDelayTimerRef.current !== null) {
        stopContinuousFire();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [startContinuousFire, stopContinuousFire]);

  // Clean up timers & rAF on unmount
  useEffect(() => {
    return () => {
      if (holdDelayTimerRef.current) window.clearTimeout(holdDelayTimerRef.current);
      if (fireTimerRef.current) window.clearInterval(fireTimerRef.current);
      if (burstTimerRef.current) window.clearInterval(burstTimerRef.current);
      if (cleanTimerRef.current) window.clearTimeout(cleanTimerRef.current);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="skills"
      data-theme={theme}
      onMouseEnter={() => {
        isPointerInSectionRef.current = true;
      }}
      onMouseLeave={() => {
        isPointerInSectionRef.current = false;
      }}
      className="relative overflow-x-clip py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-[14px] sm:px-[24px] lg:px-[48px]">
        {/* Top Editorial Heading */}
        <div className="gsap-reveal max-w-3xl">
          <div className="mb-3 flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--text-muted)]">
            <span className="h-2 w-2 rounded-full bg-[#e0141c]" aria-hidden="true" />
            <span>Interactive Stack · 2026</span>
          </div>

          <h2 className="font-clash text-[clamp(40px,4.8vw,74px)] font-semibold leading-[0.98] tracking-[-0.03em] text-[var(--text-primary)]">
            MY TECHNICAL{' '}
            <span className="font-editorial font-normal italic text-[#e0141c] dark:text-[#ff4d52]">
              skills.
            </span>
          </h2>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
            My stack comes out of this gun. Click or hold the 3D trigger — or pick a category — and catch each slip as it lands.
          </p>
        </div>

        {/* Category Burst Pills */}
        <div
          role="group"
          aria-label="Filter and spray skills by category"
          className="mt-5 mb-6 sm:mt-7 sm:mb-8 flex flex-wrap items-center gap-1.5 sm:gap-2"
        >
          <button
            type="button"
            onClick={() => fireCategoryBurst('ALL')}
            className={`rounded-full border px-2.5 py-1.5 sm:px-4 sm:py-2 font-mono text-[9.5px] sm:text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.16em] transition-all ${
              activeCategory === 'ALL'
                ? 'border-[#e0141c] bg-[#e0141c] text-white shadow-sm'
                : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[#e0141c]'
            }`}
          >
            All Skills
          </button>

          {SKILL_CATEGORIES.map((cat) => (
            <button
              key={cat.code}
              type="button"
              onClick={() => fireCategoryBurst(cat.code)}
              className={`rounded-full border px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.14em] transition-all ${
                activeCategory === cat.code
                  ? 'border-[#e0141c] bg-[#e0141c] text-white shadow-sm'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[#e0141c] hover:text-[var(--text-primary)]'
              }`}
            >
              {cat.title}
            </button>
          ))}
        </div>

        {/* Main Interactive Money-Gun Stage */}
        <div
          ref={stageRef}
          className="relative grid grid-cols-12 items-start gap-2.5 sm:gap-8 lg:gap-10"
        >
          {/* Flying Slips Overlay Layer (60fps rAF transform target) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30 overflow-visible"
          >
            {flyingSlips.map((slip) => (
              <div
                key={slip.uid}
                ref={(el) => {
                  if (el) slipNodeRefs.current.set(slip.uid, el);
                  else slipNodeRefs.current.delete(slip.uid);
                }}
                style={{
                  width: `${FLIGHT_W}px`,
                  height: `${FLIGHT_H}px`,
                  marginLeft: `${-FLIGHT_W / 2}px`,
                  marginTop: `${-FLIGHT_H / 2}px`,
                  backgroundColor: slip.skill.bg,
                  color: slip.skill.text,
                  borderColor: slip.skill.border,
                  willChange: 'transform, opacity',
                }}
                className="absolute left-0 top-0 flex flex-col justify-center rounded-[7px] border px-4 shadow-[0_14px_28px_rgba(0,0,0,0.18)]"
              >
                <span
                  style={{ fontSize: `${getFlightTitleFontSize(slip.skill.name)}px` }}
                  className="truncate font-slip font-black uppercase leading-none tracking-[-0.02em]"
                >
                  {slip.skill.name}
                </span>
              </div>
            ))}
          </div>

          {/* LEFT COLUMN ON DESKTOP & MOBILE: Keycap Controls + Big Red 3D Paper Gun */}
          <div className="order-1 col-span-6 space-y-2 sm:space-y-4">
            {/* Tactile Keycap Action Row */}
            <div className="flex w-[290px] sm:w-auto origin-top-left scale-[0.58] sm:scale-90 lg:scale-100 -mb-5 sm:-mb-1 lg:mb-0 flex-nowrap items-center gap-3 sm:gap-4">
              <button
                type="button"
                data-spray-trigger="true"
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture?.(e.pointerId);
                  startContinuousFire();
                }}
                onPointerUp={stopContinuousFire}
                onPointerLeave={stopContinuousFire}
                onPointerCancel={stopContinuousFire}
                onKeyDown={(e) => {
                  if (e.repeat) return;
                  if (e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    startContinuousFire();
                  }
                }}
                onKeyUp={(e) => {
                  if (e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    stopContinuousFire();
                  }
                }}
                className="relative inline-flex h-[54px] select-none items-center gap-2.5 rounded-[14px] bg-[#141416] px-6 pr-9 font-clash text-sm font-semibold text-white shadow-[0_7px_0_#000000] transition-transform duration-100 hover:bg-[#1f1f24] active:translate-y-[5px] active:shadow-[0_2px_0_#000000] dark:bg-[#f4f4f6] dark:text-[#111114] dark:shadow-[0_7px_0_#a1a1aa] dark:hover:bg-white dark:active:shadow-[0_2px_0_#a1a1aa]"
              >
                <Sparkles className="h-4 w-4 text-[#ff4d52]" aria-hidden="true" />
                <span>Spray my skills</span>
                <span
                  aria-hidden="true"
                  className="absolute right-2.5 top-2 font-mono text-[9px] uppercase tracking-wider opacity-55"
                >
                  SPC
                </span>
              </button>

              <button
                type="button"
                onClick={handleCleanUp}
                className="relative inline-flex h-[54px] select-none items-center gap-2 rounded-[14px] border border-[#d4d4dc] bg-white px-5 pr-8 font-clash text-sm font-semibold text-[#111114] shadow-[0_7px_0_#c4c4cf] transition-transform duration-100 hover:bg-zinc-50 active:translate-y-[5px] active:shadow-[0_2px_0_#c4c4cf] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:shadow-[0_7px_0_#09090b] dark:hover:bg-zinc-800 dark:active:shadow-[0_2px_0_#09090b]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clean up</span>
                <span
                  aria-hidden="true"
                  className="absolute right-2.5 top-2 font-mono text-[10px] opacity-55"
                >
                  ↺
                </span>
              </button>
            </div>

            <PaperMoneyGun
              firing={firing}
              shotSeq={shotSeq}
              muzzleAnchorRef={muzzleAnchorRef}
              onPointerDown={startContinuousFire}
              onPointerUp={stopContinuousFire}
            />
          </div>

          {/* RIGHT COLUMN ON DESKTOP & MOBILE: What Came Out Tray */}
          <div className="order-2 col-span-6 flex flex-col">
            {/* Tray Area */}
            <div ref={trayRef} className="flex-1">
              <div className="mb-4 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
                  WHAT CAME OUT
                </p>
              </div>

              {trayEntries.length === 0 ? (
                <div className="flex min-h-[250px] flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-elevated)]/40 p-8 text-center">
                  <p className="font-display text-lg font-semibold text-[var(--text-primary)]">
                    Pull the trigger to pop out my skills
                  </p>
                </div>
              ) : (
                <div
                  className={`flex flex-wrap gap-[10px] transition-all duration-200 ${
                    cleaningUp ? 'scale-95 opacity-0' : 'scale-100 opacity-100'
                  }`}
                >
                  {trayEntries.map(({ skill, arrived }) => {
                    const isHopping = hoppedId === skill.id;
                    return (
                      <div
                        key={skill.id}
                        ref={(el) => {
                          if (el) traySlotRefs.current.set(skill.id, el);
                          else traySlotRefs.current.delete(skill.id);
                        }}
                        style={{
                          backgroundColor: skill.bg,
                          color: skill.text,
                          borderColor: skill.border,
                          transform: isHopping ? 'translateY(-8px)' : undefined,
                        }}
                        className={`flex h-[58px] items-center justify-center rounded-[7px] border px-4 text-left shadow-sm transition-all duration-200 hover:-translate-y-1.5 hover:shadow-md ${
                          arrived ? 'opacity-100' : 'pointer-events-none opacity-0'
                        }`}
                      >
                        <span
                          style={{ fontSize: `${getTrayTitleFontSize(skill.name)}px` }}
                          className="font-slip font-black uppercase leading-none tracking-[-0.015em]"
                        >
                          {skill.name}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
