'use client';

import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function isAnimationsOff() {
  return typeof document !== 'undefined' && document.documentElement.classList.contains('animationsOff');
}

interface CinemaRotationProps {
  slides: ReactNode[];
  labels?: string[];
  id?: string;
  eyebrow?: string;
  heading?: string;
}

export function CinemaRotation({ slides, labels, id, eyebrow, heading }: CinemaRotationProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const total = slides.length;

  // Pinning wraps this element in a spacer that React doesn't know about. A layout effect's cleanup unwraps it
  // before React removes the page; with useEffect it runs too late and leaving the page crashes (removeChild).
  useLayoutEffect(() => {
    if (isAnimationsOff() || total < 2) return;

    const wrap = wrapRef.current;
    if (!wrap) return;

    const viewport = wrap.querySelector('.cinemaViewport') as HTMLElement;
    const slideEls = wrap.querySelectorAll<HTMLElement>('.cinemaSlide');
    const counter = wrap.querySelector('.cinemaCountCurrent') as HTMLElement;
    const progress = wrap.querySelector('.cinemaProgress') as HTMLElement;
    const label = wrap.querySelector('.cinemaLabel') as HTMLElement;

    if (!viewport || slideEls.length < 2) return;

    const ctx = gsap.context(() => {
      gsap.set(slideEls, { rotateY: (i) => (i === 0 ? 0 : 90), opacity: (i) => (i === 0 ? 1 : 0) });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: wrap,
          start: 'top top',
          end: () => `+=${total * 80}%`,
          pin: true,
          scrub: 0.4,
          onUpdate(self) {
            const idx = Math.min(Math.floor(self.progress * total), total - 1);
            if (counter) counter.textContent = String(idx + 1).padStart(2, '0');
            if (progress) progress.style.transform = `scaleX(${self.progress})`;
            if (label && labels?.[idx]) label.textContent = labels[idx];
            setCurrent(idx);
          },
        },
      });

      for (let i = 0; i < total - 1; i++) {
        tl.to(slideEls[i], { rotateY: -90, opacity: 0, duration: 1, ease: 'power2.inOut' }, i);
        tl.fromTo(
          slideEls[i + 1],
          { rotateY: 90, opacity: 0 },
          { rotateY: 0, opacity: 1, duration: 1, ease: 'power2.inOut' },
          i,
        );
      }
    });

    return () => ctx.revert();
  }, [total, labels]);

  return (
    <div className="cinemaRotation" ref={wrapRef} id={id}>
      {(eyebrow || heading) && (
        <div className="container cinemaHeader">
          {eyebrow && <span className="cinemaEyebrow">{eyebrow}</span>}
          {heading && <h2 className="cinemaHeading">{heading}</h2>}
        </div>
      )}
      <div className="cinemaViewport" style={{ perspective: '1200px' }}>
        {slides.map((slide, i) => (
          <div key={i} className="cinemaSlide" style={{ opacity: i === 0 ? 1 : 0 }}>
            {slide}
          </div>
        ))}
      </div>
      <div className="container cinemaControls">
        <div className="cinemaCounter">
          <span className="cinemaCountCurrent">01</span>
          <span className="cinemaCountSep">/</span>
          <span className="cinemaCountTotal">{String(total).padStart(2, '0')}</span>
        </div>
        {labels?.[current] && <span className="cinemaLabel">{labels[current]}</span>}
        <div className="cinemaProgressTrack">
          <div className="cinemaProgress" />
        </div>
      </div>
    </div>
  );
}
