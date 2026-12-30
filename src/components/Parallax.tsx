import React, { useEffect } from 'react';

/**
 * Single shared rAF-throttled scroll listener that updates `--mc-p` (-1..1)
 * on every `[data-mc-parallax]` element, plus `--mc-scroll-y` on `documentElement`.
 */
export function useGlobalParallax(): void {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const vh = window.innerHeight || 1;
      const scrollY = window.scrollY;
      document.documentElement.style.setProperty('--mc-scroll-y', `${scrollY.toFixed(1)}px`);

      const nodes = document.querySelectorAll<HTMLElement>('[data-mc-parallax]');
      nodes.forEach((el) => {
        const rect = el.getBoundingClientRect();
        // Progress from -1 (below viewport) through 0 (centered) to +1 (above viewport)
        const center = rect.top + rect.height * 0.5;
        const p = Math.max(-1.25, Math.min(1.25, (vh * 0.5 - center) / (vh * 0.85)));
        el.style.setProperty('--mc-p', p.toFixed(4));
      });
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);
}

interface ParallaxProps {
  children: React.ReactNode;
  speed?: number; // px shifted across viewport traversal (negative = slower/deeper, positive = faster/closer)
  className?: string;
}

export const Parallax: React.FC<ParallaxProps> = ({
  children,
  speed = 28,
  className = '',
}) => (
  <div
    data-mc-parallax=""
    style={{ ['--mc-speed' as string]: `${speed}px` }}
    className={`mc-parallax ${className}`}
  >
    {children}
  </div>
);
