'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import styles from './BuildingExplorer.module.css';

const WORD = 'AUREUM';
const STATS = [
  ['16', 'Kanal landmark'],
  ['4', 'Retail levels'],
  ['7', 'Residential floors'],
] as const;
const SEEN_KEY = 'aureum-explorer-intro';

/**
 * A short film-style opening the first time the explorer scrolls into view in a session:
 * letterbox bars, the name letter by letter, three headline numbers, then the bars open on the tower.
 */
export function ExplorerIntro({ reducedMotion }: { reducedMotion: boolean }) {
  const [state, setState] = useState<'waiting' | 'playing' | 'done'>('waiting');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion || sessionStorage.getItem(SEEN_KEY)) {
      const id = requestAnimationFrame(() => setState('done'));
      return () => cancelAnimationFrame(id);
    }
    const node = ref.current?.parentElement;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        sessionStorage.setItem(SEEN_KEY, '1');
        setState('playing');
      },
      { threshold: 0.55 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [reducedMotion]);

  useEffect(() => {
    if (state !== 'playing') return;
    const timer = window.setTimeout(() => setState('done'), 3600);
    return () => window.clearTimeout(timer);
  }, [state]);

  if (state === 'done') return null;

  return (
    <div
      ref={ref}
      className={styles.intro}
      data-state={state}
      aria-hidden="true"
      onClick={() => setState('done')}
    >
      <div className={styles.introBar} data-edge="top" />
      <div className={styles.introBar} data-edge="bottom" />
      {state === 'playing' ? (
        <div className={styles.introTitle}>
          <Image className={styles.introLogo} src="/assets/aureum/logo-2.png" alt="" width={256} height={256} priority />
          <p className={styles.introKicker}>Bahria Town · Ring Road Interchange · Lahore</p>
          <h2>
            {WORD.split('').map((letter, index) => (
              <span key={index} style={{ animationDelay: `${200 + index * 70}ms` }}>{letter}</span>
            ))}
          </h2>
          <i className={styles.introRule} />
          <p className={styles.introSub}>Mall · Residences · Offices · Hotel</p>
          <dl className={styles.introStats}>
            {STATS.map(([value, label], index) => (
              <div key={label} style={{ animationDelay: `${1250 + index * 140}ms` }}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <small className={styles.introSkip}>Click to skip</small>
        </div>
      ) : null}
    </div>
  );
}
