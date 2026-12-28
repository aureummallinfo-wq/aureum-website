'use client';

import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function isAnimationsOff() {
  return typeof document !== 'undefined' && document.documentElement.classList.contains('animationsOff');
}

/** Fade-and-slide-up reveal for any element entering the viewport. */
export function useReveal(selector = '.gsap-reveal') {
  useEffect(() => {
    if (isAnimationsOff()) return;

    const els = document.querySelectorAll(selector);
    if (!els.length) return;

    const ctx = gsap.context(() => {
      els.forEach((el) => {
        gsap.fromTo(
          el,
          { y: 48, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              toggleActions: 'play none none none',
            },
          },
        );
      });
    });

    return () => ctx.revert();
  }, [selector]);
}

/** Stagger children into view one after another. */
export function useStagger(containerSelector = '.gsap-stagger') {
  useEffect(() => {
    if (isAnimationsOff()) return;

    const containers = document.querySelectorAll(containerSelector);
    if (!containers.length) return;

    const ctx = gsap.context(() => {
      containers.forEach((container) => {
        const items = container.children;
        gsap.fromTo(
          items,
          { y: 32, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.12,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: container,
              start: 'top 85%',
              toggleActions: 'play none none none',
            },
          },
        );
      });
    });

    return () => ctx.revert();
  }, [containerSelector]);
}

/** Parallax: element moves slower than scroll. */
export function useParallax(selector = '.gsap-parallax', speed = -40) {
  useEffect(() => {
    if (isAnimationsOff()) return;

    const els = document.querySelectorAll(selector);
    if (!els.length) return;

    const ctx = gsap.context(() => {
      els.forEach((el) => {
        gsap.to(el, {
          y: speed,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        });
      });
    });

    return () => ctx.revert();
  }, [selector, speed]);
}

/** Hero image scales from 1.1 to 1 on scroll, with a subtle fade. */
export function useHeroZoom(selector = '.heroCinema') {
  useEffect(() => {
    if (isAnimationsOff()) return;

    const hero = document.querySelector(selector);
    if (!hero) return;

    const media = hero.querySelector('.heroCinemaImage, .heroCinemaVideo') as HTMLElement | null;
    const inner = hero.querySelector('.heroCinemaInner') as HTMLElement | null;

    const ctx = gsap.context(() => {
      if (media) {
        gsap.fromTo(
          media,
          { scale: 1 },
          {
            scale: 1.15,
            ease: 'none',
            scrollTrigger: {
              trigger: hero,
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          },
        );
      }

      if (inner) {
        gsap.to(inner, {
          y: -60,
          opacity: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: '40% top',
            scrub: true,
          },
        });
      }
    });

    return () => ctx.revert();
  }, [selector]);
}

/** Heading text splits into words and reveals them with stagger. */
export function useTextReveal(selector = '.gsap-text-reveal') {
  useEffect(() => {
    if (isAnimationsOff()) return;

    const headings = document.querySelectorAll(selector);
    if (!headings.length) return;

    const ctx = gsap.context(() => {
      headings.forEach((heading) => {
        const text = heading.textContent || '';
        const words = text.split(/\s+/).filter(Boolean);

        // The extra padding keeps the tails of letters such as y and p inside the mask.
        heading.innerHTML = words
          .map((word) => `<span class="gsap-word-mask" style="display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:0.25em;margin-bottom:-0.25em"><span class="gsap-word" style="display:inline-block;transform:translateY(130%)">${word}</span></span>`)
          .join(' ');

        const wordEls = heading.querySelectorAll('.gsap-word');

        gsap.to(wordEls, {
          y: 0,
          duration: 0.7,
          stagger: 0.05,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: heading,
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
        });
      });
    });

    return () => ctx.revert();
  }, [selector]);
}


/** Wrapper component that initialises all homepage scroll animations. */
export function ScrollAnimations() {
  useHeroZoom();
  useReveal();
  useStagger();
  useParallax();
  useTextReveal();

  return null;
}
