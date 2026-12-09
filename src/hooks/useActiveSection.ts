import { useEffect, useState } from 'react';
import { NAV_ITEMS, type SectionId } from '../data/personal';

export function useActiveSection(enabled: boolean): SectionId {
  const [activeSection, setActiveSection] = useState<SectionId>('home');

  useEffect(() => {
    if (!enabled) return;

    const sectionIds = NAV_ITEMS.map((item) => item.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const ratios = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          ratios.set(entry.target.id, entry.intersectionRatio);
        }

        let bestId: SectionId | null = null;
        let bestScore = -1;

        for (const el of elements) {
          const rect = el.getBoundingClientRect();
          const ratio = ratios.get(el.id) ?? 0;
          // Bias slightly toward sections near the top viewport focal band
          const viewportCenterDistance = Math.abs(rect.top - window.innerHeight * 0.28);
          const visibilityBoost = ratio > 0 ? ratio * 1000 - viewportCenterDistance * 0.25 : -1000;
          if (visibilityBoost > bestScore) {
            bestScore = visibilityBoost;
            bestId = el.id as SectionId;
          }
        }

        if (bestId && bestScore > -1000) {
          setActiveSection(bestId);
        }
      },
      {
        rootMargin: '-12% 0px -35% 0px',
        threshold: [0, 0.15, 0.3, 0.5, 0.75],
      }
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [enabled]);

  return activeSection;
}
