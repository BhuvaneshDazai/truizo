'use client';

import { useEffect, useState } from 'react';

export function CustomCursor() {
  const [position, setPosition] = useState({ x: -100, y: -100 });
  const [ringPosition, setRingPosition] = useState({ x: -100, y: -100 });
  const [isHover, setIsHover] = useState(false);

  useEffect(() => {
    let raf = 0;

    const handleMouseMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        setRingPosition((prev) => ({
          x: prev.x + (e.clientX - prev.x) * 0.2,
          y: prev.y + (e.clientY - prev.y) * 0.2,
        }));
      });
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const isInteractive = target.closest('a, button, [data-cursor="hover"], input, textarea, select, [role="button"]');
      setIsHover(!!isInteractive);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseover', handleMouseOver);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseover', handleMouseOver);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <div className="cursor-ring hidden lg:block" style={{ transform: `translate(${ringPosition.x}px, ${ringPosition.y}px) translate(-50%, -50%) ${isHover ? 'scale(1.7)' : 'scale(1)'}` }} />
      <div className="cursor-dot hidden lg:block" style={{ transform: `translate(${position.x}px, ${position.y}px) translate(-50%, -50%)` }} />
    </>
  );
}