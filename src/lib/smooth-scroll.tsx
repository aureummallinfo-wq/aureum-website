'use client';

import { useEffect, useRef } from 'react';
import Lenis from '@studio-freight/lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let lenisInstance: Lenis | null = null;

export function getLenis() {
  return lenisInstance;
}

export function SmoothScroll() {
  const ref = useRef<Lenis | null>(null);

  useEffect(() => {
    if (document.documentElement.classList.contains('animationsOff')) return;
    if (typeof window === 'undefined') return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const lenis = new Lenis({
      lerp: 0.08,
      smoothWheel: true,
      wheelMultiplier: 1.2,
      touchMultiplier: 1.8,
    });

    ref.current = lenis;
    lenisInstance = lenis;

    // Lenis and ScrollTrigger must share the same clock. Running a separate
    // requestAnimationFrame loop makes scroll-linked animations drift and can
    // produce visible judder on busy pages.
    const updateScrollTrigger = () => ScrollTrigger.update();
    const raf = (time: number) => lenis.raf(time * 1000);

    lenis.on('scroll', updateScrollTrigger);
    gsap.ticker.add(raf);
    ScrollTrigger.refresh();

    return () => {
      lenis.off('scroll', updateScrollTrigger);
      gsap.ticker.remove(raf);
      lenis.destroy();
      ref.current = null;
      lenisInstance = null;
    };
  }, []);

  return null;
}
