import { useEffect, useState } from 'react';
import { prefersReducedMotion } from '../../animations/gsap';

interface AnimatedRolesProps {
  roles: readonly string[];
}

export function AnimatedRoles({ roles }: AnimatedRolesProps) {
  const [roleIndex, setRoleIndex] = useState(0);
  const [displayed, setDisplayed] = useState('');
  const [isErasing, setIsErasing] = useState(false);
  const [reduced, setReduced] = useState(() => prefersReducedMotion());

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (reduced) return;

    const currentRole = roles[roleIndex] ?? '';
    let delay = 58;

    if (!isErasing) {
      delay = displayed.length < currentRole.length ? 58 : 1750;
    } else {
      delay = displayed.length > 0 ? 34 : 180;
    }

    const timer = window.setTimeout(() => {
      if (!isErasing) {
        if (displayed.length < currentRole.length) {
          setDisplayed(currentRole.slice(0, displayed.length + 1));
        } else {
          setIsErasing(true);
        }
      } else if (displayed.length > 0) {
        setDisplayed(displayed.slice(0, -1));
      } else {
        setIsErasing(false);
        setRoleIndex((prev) => (prev + 1) % roles.length);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [displayed, isErasing, reduced, roleIndex, roles]);

  return (
    <div className="min-h-[2.25rem] sm:min-h-[2.75rem] flex items-center" aria-live="off">
      <p className="font-editorial italic text-2xl sm:text-3xl md:text-[2rem] tracking-[-0.01em] text-[var(--text-secondary)]">
        <span>{reduced ? roles.join(' · ') : displayed}</span>
        {!reduced && (
          <span
            aria-hidden="true"
            className="animate-cursor-blink ml-1 inline-block h-[1.05em] w-[2px] translate-y-[0.12em] bg-[var(--accent)]"
          />
        )}
      </p>
      <span className="sr-only">{roles.join(', ')}</span>
    </div>
  );
}
