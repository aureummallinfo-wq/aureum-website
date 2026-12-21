'use client';

import Image from 'next/image';
import { forwardRef, type CSSProperties } from 'react';
import { EXPLORER_FLOORS, EXPLORER_TOWER, type ExplorerFloor } from '../experience-data';
import { TimeSlider } from './TimeSlider';
import styles from './BuildingExplorer.module.css';

type BuildingStageProps = {
  selectedFloor: number;
  /** 0 is golden hour, 1 is night. */
  timeOfDay: number;
  onTimeOfDayChange: (value: number) => void;
  onFloorChange: (floor: number) => void;
  onFloorOpen: () => void;
};

const pct = (value: number) => `${Math.round(value * 100) / 100}%`;
const T = EXPLORER_TOWER;

/**
 * Each floor is a band that follows its slab on the render: level across the glass corner column,
 * then rising to the right with the facade's perspective. The clip path also limits the hit area,
 * so neighbouring floors never overlap.
 */
function floorStyle(floor: ExplorerFloor) {
  const minY = floor.top - floor.rise;
  const maxY = floor.top + T.floorHeight;
  const width = T.right - T.left;
  const height = maxY - minY;
  const x = (value: number) => pct(((value - T.left) / width) * 100);
  const y = (value: number) => pct(((value - minY) / height) * 100);
  return {
    '--zone-top': `${minY}%`,
    '--zone-left': `${T.left}%`,
    '--zone-width': `${width}%`,
    '--zone-height': `${height}%`,
    '--zone-shape': `polygon(${[
      `${x(T.left)} ${y(floor.top)}`,
      `${x(T.corner)} ${y(floor.top)}`,
      `${x(T.right)} ${y(floor.top - floor.rise)}`,
      `${x(T.right)} ${y(maxY - floor.bottomRise)}`,
      `${x(T.corner)} ${y(maxY)}`,
      `${x(T.left)} ${y(maxY)}`,
    ].join(', ')})`,
  } as CSSProperties;
}

/** The floating card sits beside the right end of the selected band, where the facade meets it. */
function cardTop(floor: ExplorerFloor | undefined) {
  if (!floor) return '30%';
  return `${(floor.top - floor.rise + floor.top + T.floorHeight - floor.bottomRise) / 2}%`;
}

const CANVAS_STYLE = {
  '--tower-ratio': T.aspectRatio,
  '--tower-narrow-focus-x': T.narrowFocusX,
  '--card-left': `${T.right + 2.2}%`,
} as CSSProperties;

export const BuildingStage = forwardRef<HTMLDivElement, BuildingStageProps>(function BuildingStage(
  { selectedFloor, timeOfDay, onTimeOfDayChange, onFloorChange, onFloorOpen },
  ref,
) {
  return (
    <div
      className={`${styles.stage} ${styles.buildingStage}`}
      ref={ref}
      data-stage="building"
      style={{ '--night': timeOfDay } as CSSProperties}
    >
      {/* The image and floor bands share one box that is sized like `object-fit: cover`, so the bands stay on the tower at every viewport size. */}
      <div className={styles.towerFrame}>
        <div className={styles.towerCanvas} style={CANVAS_STYLE}>
          <Image
            className={styles.buildingImage}
            src={T.image}
            alt={T.imageAlt}
            fill
            priority
            sizes="(max-width: 760px) 240vw, 100vw"
          />
          {/* Sky grade and interior glow that follow the time-of-day slider. */}
          <div className={styles.towerSky} aria-hidden="true" />
          <div className={styles.towerGlow} aria-hidden="true" />
          <div className={styles.floorZones} role="group" aria-label="Residential floors 6 to 12">
            {EXPLORER_FLOORS.map((floor) => (
              <button
                className={styles.floorZone}
                data-floor={floor.number}
                data-selected={floor.number === selectedFloor || undefined}
                key={floor.number}
                type="button"
                style={floorStyle(floor)}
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
            style={{ '--card-top': cardTop(EXPLORER_FLOORS.find((floor) => floor.number === selectedFloor)) } as CSSProperties}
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

      <TimeSlider className={styles.buildingTime} value={timeOfDay} onChange={onTimeOfDayChange} />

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
