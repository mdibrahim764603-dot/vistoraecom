'use client';
import { useRef, MouseEvent, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  className?: string;
  intensity?: number;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

export default function Card3D({ children, className = '', intensity = 15, onMouseEnter, onMouseLeave }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(1000px) rotateY(${x * intensity}deg) rotateX(${-y * intensity}deg) translateZ(10px)`;
  };

  const onLeave = () => {
    if (ref.current) {
      ref.current.style.transform = 'perspective(1000px) rotateY(0deg) rotateX(0deg) translateZ(0)';
    }
    onMouseLeave?.();
  };

  return (
    <div
      ref={ref}
      className={`card-3d ${className}`}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      onMouseEnter={onMouseEnter}
    >
      {children}
    </div>
  );
}
