import { useEffect, useState } from 'react';
import { prefersReducedMotion } from '../../animations/gsap';
import { VenomButtonStage } from './VenomButtonStage';

interface IntroScreenProps {
  onEnterComplete: () => void;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function IntroScreen({ onEnterComplete }: IntroScreenProps) {
  const [revealing, setRevealing] = useState(false);
  const [maskRadius, setMaskRadius] = useState(0);

  useEffect(() => {
    if (!revealing) return;

    if (prefersReducedMotion()) {
      onEnterComplete();
      return;
    }

    const durationMs = 1600;
    const start = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = easeInOutCubic(progress);
      setMaskRadius(eased * 155);

      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        onEnterComplete();
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [revealing, onEnterComplete]);

  const maskValue = revealing
    ? `radial-gradient(circle at 50% 50%, transparent ${maskRadius.toFixed(2)}%, black ${(maskRadius + 0.5).toFixed(2)}%)`
    : undefined;

  return (
    <div
      role="region"
      aria-label="Portfolio Introduction"
      style={{
        maskImage: maskValue,
        WebkitMaskImage: maskValue,
        pointerEvents: revealing ? 'none' : 'auto',
      }}
      className="fixed inset-0 z-[100] bg-[#f5f4f6] text-[#0b0b0c]"
    >
      <VenomButtonStage
        title="Sd.Irfan"
        buttonLabel="Open My Portfolio"
        onEnter={() => {
          if (!revealing) setRevealing(true);
        }}
      />
    </div>
  );
}
