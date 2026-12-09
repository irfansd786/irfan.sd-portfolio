import { useRef, useState, type ButtonHTMLAttributes, type AnchorHTMLAttributes, type ReactNode } from 'react';
import { prefersReducedMotion } from '../../animations/gsap';

interface BaseProps {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  magnetic?: boolean;
  className?: string;
}

type ButtonAsButton = BaseProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

type ButtonAsAnchor = BaseProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
  };

export type MagneticButtonProps = ButtonAsButton | ButtonAsAnchor;

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  magnetic = true,
  className = '',
  ...props
}: MagneticButtonProps) {
  const ref = useRef<HTMLElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!magnetic || prefersReducedMotion()) return;
    if (typeof window !== 'undefined' && !window.matchMedia('(pointer: fine)').matches) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const relX = e.clientX - rect.left - rect.width / 2;
    const relY = e.clientY - rect.top - rect.height / 2;
    setOffset({ x: relX * 0.16, y: relY * 0.22 });
  };

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  const variantStyles = {
    primary:
      'bg-transparent text-[var(--text-primary)] border border-[var(--border-strong)] hover:bg-[var(--accent)] hover:border-[var(--accent)] hover:text-white',
    secondary:
      'bg-transparent text-[var(--text-primary)] border border-[var(--border-strong)] hover:bg-[var(--accent)] hover:border-[var(--accent)] hover:text-white',
    ghost:
      'bg-transparent text-[var(--text-secondary)] border border-transparent hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]',
  }[variant];

  const sizeStyles = {
    sm: 'px-4 py-2 text-xs tracking-[0.14em]',
    md: 'px-6 py-3.5 text-xs tracking-[0.16em]',
    lg: 'px-8 py-4 text-xs tracking-[0.18em]',
  }[size];

  const baseClassName = `group relative inline-flex items-center justify-center gap-2.5 rounded-sm font-mono uppercase font-medium transition-colors duration-300 select-none disabled:opacity-45 disabled:pointer-events-none ${variantStyles} ${sizeStyles} ${className}`;

  const style: React.CSSProperties = {
    transform: `translate3d(${offset.x.toFixed(1)}px, ${offset.y.toFixed(1)}px, 0)`,
    transition: offset.x === 0 && offset.y === 0 ? 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease' : 'background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease',
  };

  if ('href' in props && props.href !== undefined) {
    const { href, onMouseMove, onMouseLeave, ...anchorProps } = props as ButtonAsAnchor;
    return (
      <a
        ref={ref as React.RefObject<HTMLAnchorElement>}
        href={href}
        className={baseClassName}
        style={style}
        onMouseMove={(e) => {
          handleMouseMove(e);
          onMouseMove?.(e);
        }}
        onMouseLeave={(e) => {
          handleMouseLeave();
          onMouseLeave?.(e);
        }}
        {...anchorProps}
      >
        {children}
      </a>
    );
  }

  const { type = 'button', onMouseMove, onMouseLeave, ...buttonProps } = props as ButtonAsButton;
  return (
    <button
      ref={ref as React.RefObject<HTMLButtonElement>}
      type={type}
      className={baseClassName}
      style={style}
      onMouseMove={(e) => {
        handleMouseMove(e);
        onMouseMove?.(e);
      }}
      onMouseLeave={(e) => {
        handleMouseLeave();
        onMouseLeave?.(e);
      }}
      {...buttonProps}
    >
      {children}
    </button>
  );
}
