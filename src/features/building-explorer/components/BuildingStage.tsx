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
        </div>
        <div className={styles.buildingShade} aria-hidden="true" />
      </div>

      <div className={styles.buildingIntro}>
        <p className={styles.kicker}>Interactive residences</p>
        <h2>Choose a level.<br />Step inside.</h2>
        <p>Move across the residential tower, select a floor and explore representative Aureum homes room by room.</p>
      </div>

      <aside className={styles.floorCard} aria-live="polite">
        <div className={styles.floorCardHead}>
          <p className={styles.cardIndex}>Residential level</p>
          <div className={styles.floorNumber} key={selectedFloor} aria-label={`Floor ${selectedFloor}`}>{selectedFloor}</div>
        </div>
        <h2>Residences &amp; offices</h2>
        <p>Studio, 1 Bed, 2 Bed and Signature Glass residences on the standard upper-level layout.</p>
        <dl className={styles.floorFacts}>
          <div><dt>Levels</dt><dd>6–12</dd></div>
          <div><dt>Availability</dt><dd>Confirm</dd></div>
        </dl>
        <button className={styles.primaryAction} type="button" onClick={onFloorOpen}>Explore this level</button>
      </aside>

      <div className={styles.mobileFloorPicker}>
        <p>Select a residential level</p>
        <div>
          {EXPLORER_FLOORS.slice().reverse().map((floor) => (
            <button
              type="button"
              key={floor.number}
              data-selected={floor.number === selectedFloor || undefined}
              aria-pressed={floor.number === selectedFloor}
              onClick={() => onFloorChange(floor.number)}
            >
              {floor.number}
            </button>
          ))}
        </div>
        <button className={styles.primaryAction} type="button" onClick={onFloorOpen}>Explore floor {selectedFloor}</button>
      </div>

      <p className={styles.artistNote}>Artist&apos;s impression. Floor selection is representative; availability is subject to confirmation.</p>
    </div>
  );
});
