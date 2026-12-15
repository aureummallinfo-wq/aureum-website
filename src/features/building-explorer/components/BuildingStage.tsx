'use client';

import Image from 'next/image';
import { forwardRef, type CSSProperties } from 'react';
import { EXPLORER_FLOORS } from '../experience-data';
import styles from './BuildingExplorer.module.css';

type BuildingStageProps = {
  selectedFloor: number;
  onFloorChange: (floor: number) => void;
  onFloorOpen: () => void;
};

export const BuildingStage = forwardRef<HTMLDivElement, BuildingStageProps>(function BuildingStage(
  { selectedFloor, onFloorChange, onFloorOpen },
  ref,
) {
  return (
    <div className={`${styles.stage} ${styles.buildingStage}`} ref={ref} data-stage="building">
      <Image
        className={styles.buildingImage}
        src="/assets/aureum/approved/renders/aureum-exterior-day-view.webp"
        alt="Aureum Mall and Residences exterior with the residential tower above the mall"
        fill
        priority
        sizes="100vw"
      />
      <div className={styles.buildingShade} aria-hidden="true" />

      <div className={styles.buildingIntro}>
        <p className={styles.kicker}>Interactive residences</p>
        <h1>Choose a level.<br />Step inside.</h1>
        <p>Move across the residential tower, select a floor and explore representative Aureum homes room by room.</p>
      </div>

      <div className={styles.floorZones} role="group" aria-label="Residential floors 6 to 12">
        {EXPLORER_FLOORS.map((floor) => (
          <button
            className={styles.floorZone}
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

      <aside className={styles.floorCard} aria-live="polite">
        <p className={styles.cardIndex}>Residential level</p>
        <div className={styles.floorNumber}>{selectedFloor}</div>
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
