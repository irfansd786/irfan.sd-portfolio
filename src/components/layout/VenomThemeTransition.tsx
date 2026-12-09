import { flushSync } from 'react-dom';

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function buildVenomPolygon(
  ox: number,
  oy: number,
  baseR: number,
  maxR: number,
  progress: number,
  timeSec: number
): string {
  const pointsCount = 140;
  const tendrilMask = smoothstep(0.02, 0.14, progress) * (1 - smoothstep(0.8, 1.0, progress));
  const pts: string[] = [];

  for (let i = 0; i < pointsCount; i++) {
    const a = (i / pointsCount) * Math.PI * 2;
    const t1 = Math.sin(a * 7 + timeSec * 1.9 + Math.sin(baseR * 0.012 - timeSec * 2.6) * 1.25);
    const t2 = Math.pow(Math.max(0, Math.sin(a * 13 - timeSec * 2.4 + baseR * 0.009)), 3);
    const t3 = Math.pow(Math.max(0, Math.cos(a * 21 + baseR * 0.018 - timeSec * 3.2)), 4);
    const wave = Math.sin(a * 3 - timeSec * 1.3) * 28;

    const reach = tendrilMask * (115 * t1 + 125 * t2 + 55 * t3 + wave);
    const r = Math.max(0, Math.min(maxR + 180, baseR + reach));
    const x = Math.round(ox + Math.cos(a) * r);
    const y = Math.round(oy + Math.sin(a) * r);
    pts.push(`${x}px ${y}px`);
  }

  return `polygon(${pts.join(',')})`;
}

export function runVenomThemeTransition(
  origin: { x: number; y: number },
  toggleTheme: () => void
): void {
  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => {
      ready: Promise<void>;
      finished: Promise<void>;
    };
  };

  if (!doc.startViewTransition) {
    toggleTheme();
    return;
  }

  const root = document.documentElement;
  const maxR =
    Math.hypot(
      Math.max(origin.x, window.innerWidth - origin.x),
      Math.max(origin.y, window.innerHeight - origin.y)
    ) + 180;

  root.classList.add('venom-transition');
  root.style.setProperty('--venom-clip', `circle(0px at ${origin.x}px ${origin.y}px)`);

  const transition = doc.startViewTransition(() => {
    flushSync(() => {
      toggleTheme();
    });
  });

  let raf = 0;
  const DURATION_MS = 2400;

  transition.ready
    .then(() => {
      // Keep ::view-transition-new(root) alive for the full duration while we drive --venom-clip
      root.animate(
        { opacity: [1, 1] },
        {
          duration: DURATION_MS,
          easing: 'linear',
          pseudoElement: '::view-transition-new(root)',
        }
      );

      const start = performance.now();
      const tick = (now: number) => {
        const elapsed = now - start;
        const t = Math.min(1, elapsed / DURATION_MS);
        const eased = easeInOutCubic(t);
        const baseR = eased * maxR;
        const polygon = buildVenomPolygon(origin.x, origin.y, baseR, maxR, eased, elapsed * 0.001);
        root.style.setProperty('--venom-clip', polygon);

        if (t < 1) {
          raf = requestAnimationFrame(tick);
        }
      };

      raf = requestAnimationFrame(tick);
    })
    .catch(() => {
      // Ignore transition readiness errors
    });

  transition.finished.finally(() => {
    cancelAnimationFrame(raf);
    root.classList.remove('venom-transition');
    root.style.removeProperty('--venom-clip');
  });
}
