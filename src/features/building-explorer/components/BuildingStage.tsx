'use client';

import Image from 'next/image';
import { forwardRef, type CSSProperties } from 'react';
import { formatLakhCrore, unitsForTables } from '@/features/payment-plans/units';
import { EXPLORER_FLOORS, EXPLORER_TOWER, type ExplorerFloor } from '../experience-data';
import styles from './BuildingExplorer.module.css';

type BuildingStageProps = {
  selectedFloor: number;
  onFloorChange: (floor: number) => void;
  onFloorOpen: () => void;
};

/** Price and size range of every home on the residential floors, straight from the price list. */
const APARTMENTS = unitsForTables(['apartments']);
const FROM_PRICE = Math.min(...APARTMENTS.map((unit) => unit.row.totalPrice));
const SIZE_RANGE = [
  Math.min(...APARTMENTS.map((unit) => unit.row.sizeSqFt)),
  Math.max(...APARTMENTS.map((unit) => unit.row.sizeSqFt)),
].map((value) => new Intl.NumberFormat('en-PK').format(value)).join('–');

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

/** The same outline in the canvas' own 0–100 coordinates, drawn as the visible glow on the facade. */
function floorPoints(floor: ExplorerFloor) {
  const bottom = floor.top + T.floorHeight;
  return [
    [T.left, floor.top],
    [T.corner, floor.top],
    [T.right, floor.top - floor.rise],
    [T.right, bottom - floor.bottomRise],
    [T.corner, bottom],
    [T.left, bottom],
  ].map(([x, y]) => `${x},${y}`).join(' ');
}

/** The floating card sits in the sky to the left of the tower, level with the selected floor. */
function cardTop(floor: ExplorerFloor | undefined) {
  if (!floor) return '30%';
  return `${floor.top + T.floorHeight / 2}%`;
}

const CANVAS_STYLE = {
  '--tower-ratio': T.aspectRatio,
  '--tower-narrow-focus-x': T.narrowFocusX,
  '--card-right': `${100 - T.left + 1.6}%`,
} as CSSProperties;

export const BuildingStage = forwardRef<HTMLDivElement, BuildingStageProps>(function BuildingStage(
  { selectedFloor, onFloorChange, onFloorOpen },
  ref,
) {
  return (
    <div className={`${styles.stage} ${styles.buildingStage}`} ref={ref} data-stage="building">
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
          <svg className={styles.floorGlow} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="aureum-floor-glow" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor="rgb(255 226 170)" stopOpacity="0.62" />
                <stop offset="0.35" stopColor="rgb(255 214 150)" stopOpacity="0.44" />
                <stop offset="1" stopColor="rgb(255 214 150)" stopOpacity="0.3" />
              </linearGradient>
            </defs>
            {EXPLORER_FLOORS.map((floor) => (
              <polygon
                key={floor.number}
                points={floorPoints(floor)}
                data-active={floor.number === selectedFloor || undefined}
              />
            ))}
          </svg>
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
              <span>Residences</span>
            </div>
            <p className={styles.floorCardMeta}>
              Floor {selectedFloor} of 12 · Apartments &amp; offices<br />
              Studio to Signature Glass · {SIZE_RANGE} sq ft
            </p>
            <p className={styles.floorCardPrice}>From <strong>PKR {formatLakhCrore(FROM_PRICE)}</strong></p>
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
          <strong>Residences</strong>
        </div>
        <button className={styles.enterPill} type="button" onClick={onFloorOpen}>Enter floor</button>
      </div>

      <p className={styles.artistNote}>Artist&apos;s impression. Floor selection is representative; availability is subject to confirmation.</p>
    </div>
  );
});
