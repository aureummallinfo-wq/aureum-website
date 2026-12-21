'use client';

import Image from 'next/image';
import { forwardRef, useState, type CSSProperties } from 'react';
import { ACCESS } from '@/lib/project-facts';
import { EXPLORER_ARRIVAL } from '../experience-data';
import styles from './BuildingExplorer.module.css';

type ArrivalStageProps = {
  /** True while the viewer is open on top, so the stage can't be reached behind it. */
  inert?: boolean;
  onSpotOpen: (index: number) => void;
};

const A = EXPLORER_ARRIVAL;

const CANVAS_STYLE = {
  '--tower-ratio': A.aspectRatio,
  '--tower-zoom': 1.02,
  '--tower-focus-x': 0.5,
  '--tower-focus-y': 0.82,
  '--tower-narrow-focus-x': 0.5,
} as CSSProperties;

/**
 * Ground-level arrival at the mall podium: numbered points on the render and a strip of cards
 * underneath. Hovering either one lights up its partner; clicking opens the interior in the viewer.
 */
export const ArrivalStage = forwardRef<HTMLDivElement, ArrivalStageProps>(function ArrivalStage(
  { inert, onSpotOpen },
  ref,
) {
  const [active, setActive] = useState<number | null>(null);

  return (
    <div className={`${styles.stage} ${styles.arrivalStage}`} ref={ref} data-stage="arrival" inert={inert}>
      <div className={styles.towerFrame}>
        <div className={styles.towerCanvas} style={CANVAS_STYLE}>
          <Image className={styles.buildingImage} src={A.image} alt={A.imageAlt} fill priority sizes="(max-width: 760px) 200vw, 100vw" />
          {A.spots.map((spot, index) => (
            <button
              key={spot.id}
              type="button"
              className={styles.arrivalMarker}
              data-active={active === index || undefined}
              style={{ '--hotspot-x': `${spot.hotspot.x}%`, '--hotspot-y': `${spot.hotspot.y}%`, '--delay': `${700 + index * 120}ms` } as CSSProperties}
              aria-label={`Open ${spot.label}`}
              onMouseEnter={() => setActive(index)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(index)}
              onBlur={() => setActive(null)}
              onClick={() => onSpotOpen(index)}
            >
              {index + 1}
            </button>
          ))}
        </div>
        <div className={`${styles.buildingShade} ${styles.arrivalShade}`} aria-hidden="true" />
      </div>

      <aside className={styles.accessCard} aria-label="Separate entrances">
        <p className={styles.cardIndex}>Separate entrances</p>
        <ul>
          {ACCESS.map((item) => (
            <li key={item.title}><strong>{item.title}</strong><span>{item.detail}</span></li>
          ))}
        </ul>
      </aside>

      <div className={styles.arrivalPanel}>
        <div className={styles.arrivalTitle}>
          <p className={styles.cardIndex}>Arrival</p>
          <h2>Ground <span>· Aureum Mall</span></h2>
        </div>
        <ul className={styles.arrivalCards}>
          {A.spots.map((spot, index) => (
            <li key={spot.id}>
              <button
                type="button"
                data-active={active === index || undefined}
                onMouseEnter={() => setActive(index)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(index)}
                onBlur={() => setActive(null)}
                onClick={() => onSpotOpen(index)}
              >
                <span className={styles.arrivalThumb}>
                  <Image src={spot.image} alt="" fill sizes="120px" />
                </span>
                <span>
                  <strong>{spot.label}</strong>
                  <small>{spot.tagline}</small>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <p className={styles.artistNote}>Artist&apos;s impression of the mall podium. Interiors are representative.</p>
    </div>
  );
});
