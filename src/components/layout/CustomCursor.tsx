import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../animations/gsap';

interface CustomCursorProps {
  disabled?: boolean;
  manageBodyClass?: boolean;
}

let lastPointerState = { x: -100, y: -100, visible: false };

const GLOVE_PATH =
  'M9 14V3.6a2.5 2.5 0 0 1 5 0V12.2a2.2 2.2 0 0 1 4.4 0.4a2.2 2.2 0 0 1 4.4 0.8a2.2 2.2 0 0 1 4.2 1.6V22c0 4-2.6 7-6 7H14.6c-3 0-5.4-1.8-6.6-4.4L4.1 18.6a2.3 2.3 0 0 1 3.6-2.8L9 17.4Z';
const GLOVE_LINES = 'M18.4 12.6V17.2M22.8 13.4V17.6M14 12.2V16.6';
const CUFF_PATH =
  'M12.6 28.6h12.2a1.6 1.6 0 0 1 1.6 1.6v3.4a1.6 1.6 0 0 1-1.6 1.6H12.6a1.6 1.6 0 0 1-1.6-1.6v-3.4a1.6 1.6 0 0 1 1.6-1.6Z';
const CUFF_LINES = 'M15.4 29.2v5.4M18.7 29.2v5.4M22 29.2v5.4';

export function CustomCursor({ disabled = false, manageBodyClass = true }: CustomCursorProps) {
  const handRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(() => lastPointerState.visible);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const finePointer = window.matchMedia('(pointer: fine)');

    const evaluate = () => {
      const canUse = !disabled && finePointer.matches && !prefersReducedMotion();
      setEnabled(canUse);
      if (manageBodyClass) {
        document.body.classList.toggle('has-glove-cursor', canUse);
      }
    };

    evaluate();
    finePointer.addEventListener('change', evaluate);
    return () => {
      finePointer.removeEventListener('change', evaluate);
      if (manageBodyClass) {
        document.body.classList.remove('has-glove-cursor');
      }
    };
  }, [disabled, manageBodyClass]);

  useEffect(() => {
    if (!enabled) return;

    if (lastPointerState.visible && handRef.current) {
      handRef.current.style.transform = `translate3d(${lastPointerState.x - 15}px, ${lastPointerState.y - 2}px, 0)`;
    }

    const updatePos = (x: number, y: number) => {
      lastPointerState = { x, y, visible: true };
      setVisible(true);
      if (handRef.current) {
        // Align fingertip hotspot (11.5, 1) with exact pointer coordinates
        handRef.current.style.transform = `translate3d(${x - 15}px, ${y - 2}px, 0)`;
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      updatePos(e.clientX, e.clientY);
    };

    const onIframeMove = (e: Event) => {
      const detail = (e as CustomEvent<{ x: number; y: number }>).detail;
      if (detail) {
        updatePos(detail.x, detail.y);
      }
    };

    const onMouseLeave = () => {
      lastPointerState = { ...lastPointerState, visible: false };
      setVisible(false);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('threeui-glove-move', onIframeMove);
    document.addEventListener('mouseleave', onMouseLeave);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('threeui-glove-move', onIframeMove);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[95]">
      <div
        ref={handRef}
        className={`fixed top-0 left-0 transition-opacity duration-150 ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <svg
          width="42"
          height="46"
          viewBox="0 0 32 36"
          fill="none"
          className="overflow-visible drop-shadow-[2px_4px_2px_rgba(0,0,0,0.18)]"
        >
          <path d={CUFF_PATH} fill="#ffffff" stroke="#0b0b0b" strokeWidth="1.9" strokeLinejoin="round" />
          <path d={CUFF_LINES} stroke="#0b0b0b" strokeWidth="1.15" strokeLinecap="round" />
          <path d={GLOVE_PATH} fill="#ffffff" stroke="#0b0b0b" strokeWidth="1.9" strokeLinejoin="round" />
          <path d={GLOVE_LINES} stroke="#0b0b0b" strokeWidth="1.15" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
}
