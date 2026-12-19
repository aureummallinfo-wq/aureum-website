'use client';

import Image from 'next/image';
import { forwardRef, type CSSProperties } from 'react';
import { EXPLORER_FLOORS, EXPLORER_TOWER } from '../experience-data';
import styles from './BuildingExplorer.module.css';

type BuildingStageProps = {
  selectedFloor: number;
  onFloorChange: (floor: number) => void;
  onFloorOpen: () => void;
};

const ZONE_HEIGHT = EXPLORER_TOWER.floorHeight + EXPLORER_TOWER.perspectiveDrop;
const pct = (value: number) => `${Math.round(value * 100) / 100}%`;

/**
 * Each floor is a band that follows the tower's slabs: the glass side face slopes down to the left
 * in perspective, the front face (with the stone fins) runs level. The clip path also limits the
 * hit area, so neighbouring floors never overlap.
 */
const TOWER_STYLE = {
  '--tower-ratio': EXPLORER_TOWER.aspectRatio,
  '--zone-left': pct(EXPLORER_TOWER.left),
  '--zone-width': pct(EXPLORER_TOWER.right - EXPLORER_TOWER.left),
  '--zone-height': pct(ZONE_HEIGHT),
  '--zone-shape': `polygon(${[
    `0 ${pct((EXPLORER_TOWER.perspectiveDrop / ZONE_HEIGHT) * 100)}`,
    `${pct(((EXPLORER_TOWER.corner - EXPLORER_TOWER.left) / (EXPLORER_TOWER.right - EXPLORER_TOWER.left)) * 100)} 0`,
    '100% 0',
    `100% ${pct((EXPLORER_TOWER.floorHeight / ZONE_HEIGHT) * 100)}`,
    `${pct(((EXPLORER_TOWER.corner - EXPLORER_TOWER.left) / (EXPLORER_TOWER.right - EXPLORER_TOWER.left)) * 100)} ${pct((EXPLORER_TOWER.floorHeight / ZONE_HEIGHT) * 100)}`,
    '0 100%',
  ].join(', ')})`,
  '--label-top': pct((EXPLORER_TOWER.floorHeight / ZONE_HEIGHT) * 50),
} as CSSProperties;

export const BuildingStage = forwardRef<HTMLDivElement, BuildingStageProps>(function BuildingStage(
  { selectedFloor, onFloorChange, onFloorOpen },
  ref,
) {
  return (
    <div className={`${styles.stage} ${styles.buildingStage}`} ref={ref} data-stage="building">
      {/* The image and floor bands share one box that is sized like `object-fit: cover`, so the bands stay on the tower at every viewport size. */}
      <div className={styles.towerFrame}>
        <div className={styles.towerCanvas} style={TOWER_STYLE}>
          <Image
            className={styles.buildingImage}
            src="/assets/aureum/approved/renders/aureum-exterior-day-view.webp"
            alt="Aureum Mall and Residences exterior with the residential tower above the mall"
            fill
            priority
            sizes="(max-width: 760px) 260vw, 100vw"
          />
          <div className={styles.floorZones} role="group" aria-label="Residential floors 6 to 12">
            {EXPLORER_FLOORS.map((floor) => (
              <button
                className={styles.floorZone}
                data-floor={floor.number}
                data-selected={floor.number === selectedFloor || undefined}
                key={floor.number}
                type="button"
                style={{ '--floor-top': `${floor.top}%` } as CSSProperties}
                aria-label={`Explore residential floor ${floor.number}`}
                aria-pressed={floor.number === selectedFloor}
                onMouseEnter={() => onFloorChange(floor.number)}
                onFocus={() => onFloorChange(floor.number)}
                onClick={() => {
                  onFloorChange(floor.number);
                  onFloorOpen();
                }}
              >
                <span>Floor {floor.number}</span>
              </button>
            ))}
          </div>

          <aside
            className={styles.floorCard}
            style={{ '--card-top': `${(EXPLORER_FLOORS.find((floor) => floor.number === selectedFloor)?.top ?? 25) + EXPLORER_TOWER.floorHeight / 2}%` } as CSSProperties}
            aria-live="polite"
          >
            <p className={styles.cardIndex}>Choose your floor</p>
            <div className={styles.floorCardTitle}>
              <strong key={selectedFloor}>{selectedFloor}</strong>
              <span>Residences &amp; offices</span>
            </div>
            <p className={styles.floorCardMeta}>Studio · 426 sq ft&ensp;·&ensp;2 Bed · 1,103 sq ft<br />Representative upper-level layout</p>
            <button className={styles.floorCardAction} type="button" onClick={onFloorOpen}>
              <i aria-hidden="true" />On request · Click to enter
            </button>
          </aside>
        </div>
        <div className={styles.buildingShade} aria-hidden="true" />
      </div>

      <p className={styles.buildingHint} aria-hidden="true">Hover a floor · click to enter</p>

      <div className={styles.mobileFloorBar}>
        <div>
          <small>Floor {selectedFloor}</small>
          <strong>Residences &amp; offices</strong>
        </div>
        <button className={styles.enterPill} type="button" onClick={onFloorOpen}>Enter floor</button>
      </div>

      <p className={styles.artistNote}>Artist&apos;s impression. Floor selection is representative; availability is subject to confirmation.</p>
    </div>
  );
});
