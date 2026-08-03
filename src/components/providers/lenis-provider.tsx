'use client';

import { useEffect, useRef } from 'react';
import type Lenis from 'lenis';
import { usePrefersReducedMotion } from '@/lib/animation/use-prefers-reduced-motion';
import { registerGsap } from '@/lib/animation/register-gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function LenisProvider({ children }: { children: React.ReactNode }) {
  const reducedMotion = usePrefersReducedMotion();
  const rafIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (reducedMotion) return;

    registerGsap();

    // `cancelled` es imprescindible: el cleanup corre de forma síncrona y el
    // import() sigue pendiente, así que sin él (en StrictMode, siempre) queda
    // una instancia de Lenis y un rAF huérfanos que nadie destruye.
    let cancelled = false;
    let lenis: Lenis | null = null;

    import('lenis').then(({ default: LenisClass }) => {
      if (cancelled) return;
      lenis = new LenisClass();
      lenis.on('scroll', () => ScrollTrigger.update());

      function raf(time: number) {
        lenis?.raf(time);
        rafIdRef.current = requestAnimationFrame(raf);
      }
      rafIdRef.current = requestAnimationFrame(raf);
    });

    return () => {
      cancelled = true;
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      lenis?.destroy();
      lenis = null;
    };
  }, [reducedMotion]);

  return <>{children}</>;
}
