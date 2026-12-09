import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion, ScrollTrigger } from '../../animations/gsap';

interface ParticlePortraitRevealProps {
  src: string;
  brushSrc?: string;
  alt: string;
  triggerSelector?: string;
}

interface DotParticle {
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  r: number;
  g: number;
  b: number;
  a: number;
  size: number;
}

export function ParticlePortraitReveal({
  src,
  brushSrc,
  alt,
  triggerSelector = '#about',
}: ParticlePortraitRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const brushRef = useRef<HTMLImageElement>(null);
  const [reduced] = useState(() => prefersReducedMotion());

  useEffect(() => {
    if (reduced) return;

    const container = containerRef.current;
    const canvas = canvasRef.current;
    const imgEl = imgRef.current;
    const brushEl = brushRef.current;
    if (!container || !canvas || !imgEl) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cancelled = false;
    let triggerInstance: ScrollTrigger | null = null;
    const dots: DotParticle[] = [];

    const sourceImg = new Image();
    sourceImg.crossOrigin = 'anonymous';
    sourceImg.src = src;

    const setupParticles = () => {
      if (cancelled) return;
      const rect = container.getBoundingClientRect();
      const width = Math.max(120, Math.round(rect.width));
      const height = Math.max(160, Math.round(rect.height));
      const dpr = Math.min(2, window.devicePixelRatio || 1);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const off = document.createElement('canvas');
      off.width = width;
      off.height = height;
      const offCtx = off.getContext('2d');
      if (!offCtx) return;

      // Emulate object-contain object-top
      const scale = Math.min(width / sourceImg.width, height / sourceImg.height);
      const drawW = sourceImg.width * scale;
      const drawH = sourceImg.height * scale;
      const offsetX = (width - drawW) * 0.5;
      const offsetY = 0;

      offCtx.drawImage(sourceImg, offsetX, offsetY, drawW, drawH);
      const imgData = offCtx.getImageData(0, 0, width, height).data;

      dots.length = 0;
      const step = 6;
      const cx = width * 0.5;
      const cy = height * 0.5;

      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          const idx = (y * width + x) * 4;
          const r = imgData[idx];
          const g = imgData[idx + 1];
          const b = imgData[idx + 2];
          const a = imgData[idx + 3];

          if (a < 30) continue;

          const angle = Math.atan2(y - cy, x - cx) + (Math.random() - 0.5) * 1.5;
          const spread = 75 + Math.random() * 175;

          dots.push({
            sx: x + Math.cos(angle) * spread,
            sy: y + Math.sin(angle) * spread,
            tx: x,
            ty: y,
            r,
            g,
            b,
            a: a / 255,
            size: 1.7 + Math.random() * 1.4,
          });
        }
      }

      const renderProgress = (p: number) => {
        const clamped = Math.max(0, Math.min(1, p));
        const moveP = Math.min(1, clamped / 0.8);
        const eased = 1 - Math.pow(1 - moveP, 3);
        const imgOpacity = clamped <= 0.65 ? 0 : Math.min(1, (clamped - 0.65) / 0.3);
        const canvasOpacity = clamped <= 0.7 ? 1 : Math.max(0, 1 - (clamped - 0.7) / 0.25);

        imgEl.style.opacity = String(imgOpacity);
        if (brushEl) {
          brushEl.style.opacity = String(Math.min(1, clamped * 1.25));
          brushEl.style.transform = `scale(${0.86 + eased * 0.14})`;
        }
        canvas.style.opacity = String(canvasOpacity);

        ctx.clearRect(0, 0, width, height);
        if (canvasOpacity <= 0.01) return;

        for (let i = 0; i < dots.length; i++) {
          const d = dots[i];
          const x = d.sx + (d.tx - d.sx) * eased;
          const y = d.sy + (d.ty - d.sy) * eased;
          const dotRadius = d.size * (1 - eased * 0.15);
          ctx.fillStyle = `rgba(${d.r},${d.g},${d.b},${(d.a * (0.4 + 0.6 * eased)).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(x, y, dotRadius, 0, Math.PI * 2);
          ctx.fill();
        }
      };

      renderProgress(0);

      const triggerEl = document.querySelector(triggerSelector) ?? container;
      triggerInstance = ScrollTrigger.create({
        trigger: triggerEl,
        start: 'top 84%',
        end: 'top 22%',
        scrub: 0.4,
        onUpdate: (self) => {
          renderProgress(self.progress);
        },
      });
    };

    sourceImg.onload = setupParticles;
    if (sourceImg.complete && sourceImg.naturalWidth > 0) {
      setupParticles();
    }

    return () => {
      cancelled = true;
      triggerInstance?.kill();
    };
  }, [reduced, src, triggerSelector]);

  return (
    <div
      ref={containerRef}
      className="relative mx-auto aspect-[3/4] w-full max-w-[420px] lg:max-w-[455px] overflow-visible"
    >
      {/* Orange Brush Paint Stroke Spread Equally on Both Sides Behind Portrait */}
      {brushSrc && (
        <img
          ref={brushRef}
          src={brushSrc}
          alt=""
          aria-hidden="true"
          style={{ opacity: reduced ? 1 : 0 }}
          className="pointer-events-none absolute left-1/2 top-[12%] z-0 h-[76%] w-[114%] -translate-x-[47%] object-contain select-none"
        />
      )}

      {!reduced && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 h-full w-full"
        />
      )}

      <div
        style={{
          maskImage: 'linear-gradient(to bottom, #000 84%, rgba(0,0,0,0.4) 95%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, #000 84%, rgba(0,0,0,0.4) 95%, transparent 100%)',
        }}
        className="relative z-10 h-full w-full overflow-hidden"
      >
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          loading="eager"
          decoding="async"
          style={{ opacity: reduced ? 1 : 0 }}
          className="h-full w-full object-contain object-top select-none"
        />
      </div>
    </div>
  );
}
