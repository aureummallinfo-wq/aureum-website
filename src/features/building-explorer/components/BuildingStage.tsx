'use client';

import Image from 'next/image';
import Link from 'next/link';
import { forwardRef, type CSSProperties } from 'react';
import { formatLakhCrore, unitsForTables } from '@/features/payment-plans/units';
import {
  EXPLORER_FLOORS,
  EXPLORER_TOWER,
  EXPLORER_ZONES,
  type ExplorerCategory,
  type ExplorerFloor,
} from '../experience-data';
import { ALL_SIZES, homesPerFloor } from '../residence-sizes';
import { ContactLine } from './ContactLine';
import { TimeSlider } from './TimeSlider';
import styles from './BuildingExplorer.module.css';

type BuildingStageProps = {
  category: ExplorerCategory;
  onCategoryChange: (category: ExplorerCategory) => void;
  /** Open the scene viewer on a picture from the selected part of the building. */
  onSceneOpen: (index: number) => void;
  selectedFloor: number;
  /** 0 is golden hour, 1 is night. */
  timeOfDay: number;
  onTimeOfDayChange: (value: number) => void;
  onFloorChange: (floor: number) => void;
  onFloorOpen: () => void;
  /** True while the picture viewer is open on top. */
  inert?: boolean;
};

/** Starting price from the price list, and the size range of every home on the residential floors. */
const APARTMENTS = unitsForTables(['apartments']);
const FROM_PRICE = Math.min(...APARTMENTS.map((unit) => unit.row.totalPrice));
const SIZE_RANGE = [
  Math.min(...ALL_SIZES.map((size) => size.sqFt)),
  Math.max(...ALL_SIZES.map((size) => size.sqFt)),
].map((value) => new Intl.NumberFormat('en-PK').format(value)).join('–');

const pct = (value: number) => `${Math.round(value * 100) / 100}%`;
const T = EXPLORER_TOWER;

/**
 * Each floor is a button boxed around its outline on the render. The clip path cuts the box to that
 * outline, which also limits the hit area, so neighbouring floors never overlap.
 */
function floorShape(floor: ExplorerFloor) {
  const xs = floor.outline.map(([x]) => x);
  const ys = floor.outline.map(([, y]) => y);
  const left = Math.min(...xs);
  const top = Math.min(...ys);
  const width = Math.max(...xs) - left;
  const height = Math.max(...ys) - top;
  const points = floor.outline.map(([x, y]) => [((x - left) / width) * 100, ((y - top) / height) * 100] as const);
  return {
    /** The outline inside the button's own 100 × 100 box, for the drawn edge. */
    points: points.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' '),
    style: {
      '--zone-top': `${top.toFixed(3)}%`,
      '--zone-left': `${left.toFixed(3)}%`,
      '--zone-width': `${width.toFixed(3)}%`,
      '--zone-height': `${height.toFixed(3)}%`,
      '--zone-shape': `polygon(${points.map(([x, y]) => `${pct(x)} ${pct(y)}`).join(', ')})`,
    } as CSSProperties,
  };
}

const FLOORS = EXPLORER_FLOORS.map((floor) => ({ ...floor, shape: floorShape(floor) }));

/** The floating card sits level with the right end of the selected floor, joined to it by a thin line. */
function cardStyle(number: number) {
  const [x, y] = (EXPLORER_FLOORS.find((floor) => floor.number === number) ?? EXPLORER_FLOORS[0]).anchor;
  return { '--card-y': y.toFixed(3), '--card-reach': (T.cardLeft - x).toFixed(3) } as CSSProperties;
}

const CANVAS_STYLE = {
  '--tower-ratio': T.aspectRatio,
  '--tower-narrow-focus-x': T.narrowFocusX,
  '--card-left': `${T.cardLeft}%`,
} as CSSProperties;

const CATEGORIES: readonly { id: ExplorerCategory; label: string }[] = [
  { id: 'residences', label: 'Residences' },
  ...EXPLORER_ZONES.map((zone) => ({ id: zone.id, label: zone.label })),
];

const outlineShape = (outline: readonly (readonly [number, number])[]) =>
  `polygon(${outline.map(([x, y]) => `${x}% ${y}%`).join(', ')})`;

export const BuildingStage = forwardRef<HTMLDivElement, BuildingStageProps>(function BuildingStage(
  { category, onCategoryChange, onSceneOpen, inert, selectedFloor, timeOfDay, onTimeOfDayChange, onFloorChange, onFloorOpen },
  ref,
) {
  const zone = EXPLORER_ZONES.find((item) => item.id === category);

  return (
    <div
      className={`${styles.stage} ${styles.buildingStage}`}
      ref={ref}
      data-stage="building"
      data-category={category}
      inert={inert}
      style={{ '--night': timeOfDay } as CSSProperties}
      onPointerMove={(event) => {
        if (event.pointerType !== 'mouse') return;
        const box = event.currentTarget.getBoundingClientRect();
        event.currentTarget.style.setProperty('--px', ((event.clientX - box.left) / box.width - 0.5).toFixed(3));
        event.currentTarget.style.setProperty('--py', ((event.clientY - box.top) / box.height - 0.5).toFixed(3));
      }}
      onPointerLeave={(event) => {
        event.currentTarget.style.setProperty('--px', '0');
        event.currentTarget.style.setProperty('--py', '0');
      }}
    >
      {/* The image and floor bands share one box that is sized like `object-fit: cover`, so the bands stay on the tower at every viewport size. */}
      <div className={styles.towerFrame}>
        <div
          className={styles.towerCanvas}
          data-camera={zone ? 'zone' : undefined}
          style={zone ? ({ ...CANVAS_STYLE, '--zone-zoom': zone.camera.zoom, '--zone-x': zone.camera.x, '--zone-y': zone.camera.y } as CSSProperties) : CANVAS_STYLE}
        >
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
          {EXPLORER_ZONES.map((item) => (
            <div
              key={item.id}
              className={styles.zoneOutline}
              data-active={item.id === category || undefined}
              style={{ clipPath: outlineShape(item.outline) }}
              aria-hidden="true"
            />
          ))}
          {zone ? (
            <div className={styles.sceneSpots} key={zone.id}>
              {zone.gallery.map((scene, index) =>
                scene.spot ? (
                  <button
                    key={scene.id}
                    type="button"
                    className={styles.sceneSpot}
                    style={{ left: `${scene.spot[0]}%`, top: `${scene.spot[1]}%`, animationDelay: `${300 + index * 70}ms` } as CSSProperties}
                    onClick={() => onSceneOpen(index)}
                    aria-label={`View ${scene.label}`}
                  >
                    <span>{index + 1}</span>
                    <em>{scene.label}</em>
                  </button>
                ) : null,
              )}
            </div>
          ) : null}
          <div className={styles.floorZones} hidden={category !== 'residences'} role="group" aria-label="Residential floors 6 to 12">
            {FLOORS.map((floor) => (
              <button
                className={styles.floorZone}
                data-floor={floor.number}
                data-selected={floor.number === selectedFloor || undefined}
                key={floor.number}
                type="button"
                style={floor.shape.style}
                aria-label={`Explore residential floor ${floor.number}`}
                aria-pressed={floor.number === selectedFloor}
                onMouseEnter={() => onFloorChange(floor.number)}
                onFocus={() => onFloorChange(floor.number)}
                onClick={() => {
                  onFloorChange(floor.number);
                  onFloorOpen();
                }}
              >
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                  <polygon points={floor.shape.points} />
                </svg>
                <span>Floor {floor.number}</span>
              </button>
            ))}
          </div>

          <aside
            hidden={category !== 'residences'}
            className={styles.floorCard}
            style={cardStyle(selectedFloor)}
            aria-live="polite"
          >
            <p className={styles.cardIndex}>Choose your floor</p>
            <div className={styles.floorCardTitle}>
              <strong key={selectedFloor}>{selectedFloor}</strong>
              <span>Residences &amp; offices</span>
            </div>
            <p className={styles.floorCardMeta}>Studio to Signature Glass<br />{SIZE_RANGE} sq ft<br />{homesPerFloor('studio')} studios · {homesPerFloor('one-bedroom')} one-beds · {homesPerFloor('two-bedroom', 'two-bedroom-inner')} two-beds</p>
            <p className={styles.floorCardPrice}>From <strong>PKR {formatLakhCrore(FROM_PRICE)}</strong></p>
            <button className={styles.floorCardAction} type="button" onClick={onFloorOpen}>
              <i aria-hidden="true" />On request · Click to enter
            </button>
          </aside>
        </div>
        <div className={styles.buildingShade} aria-hidden="true" />
      </div>

      <div className={`${styles.unitTabs} ${styles.categoryTabs}`} role="tablist" aria-label="Parts of the building">
        {CATEGORIES.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === category}
            data-selected={item.id === category || undefined}
            onClick={() => onCategoryChange(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {zone ? (
        <aside className={styles.zoneCard} key={zone.id} aria-live="polite">
          <p className={styles.cardIndex}>{zone.label}</p>
          <h3>{zone.title}</h3>
          <p className={styles.floorCardMeta}>{zone.summary}</p>
          {zone.facts?.length ? (
            <dl className={styles.zoneFacts}>
              {zone.facts.map((fact) => (
                <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>
              ))}
            </dl>
          ) : null}
          {zone.levels.length ? (
            <ul className={styles.zoneLevels}>
              {zone.levels.map((level) => (
                <li key={level.name}>
                  {level.href ? (
                    <Link href={level.href}><strong>{level.name}</strong><span>{level.detail}</span></Link>
                  ) : (
                    <div><strong>{level.name}</strong><span>{level.detail}</span></div>
                  )}
                </li>
              ))}
            </ul>
          ) : null}
          {zone.note ? <p className={styles.zoneNote}>{zone.note}</p> : null}
          <ContactLine />
          <div className={styles.zoneActions}>
            {zone.gallery.length ? (
              <button className={styles.enterPill} type="button" onClick={() => onSceneOpen(0)}>View {zone.gallery.length} pictures</button>
            ) : null}
            {zone.link ? <Link className={styles.ghostPill} href={zone.link.href}>{zone.link.label}</Link> : null}
          </div>
        </aside>
      ) : null}

      {zone && zone.gallery.length ? (
        <div className={styles.sceneStrip} key={`strip-${zone.id}`}>
          <p className={styles.sceneStripTitle}><span>{zone.label}</span>{zone.title}</p>
          <div role="group" aria-label={`${zone.title} pictures`}>
            {zone.gallery.map((scene, index) => (
              <button key={scene.id} type="button" onClick={() => onSceneOpen(index)} style={{ animationDelay: `${index * 60}ms` } as CSSProperties}>
                <span className={styles.sceneStripThumb}>
                  <Image src={scene.image} alt="" fill sizes="96px" />
                  {scene.spot ? <b>{index + 1}</b> : null}
                </span>
                <span className={styles.sceneStripText}>
                  <strong>{scene.label}</strong>
                  {scene.sub ? <small>{scene.sub}</small> : null}
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <TimeSlider className={styles.buildingTime} value={timeOfDay} onChange={onTimeOfDayChange} />

      <div className={styles.mobileFloorBar} hidden={category !== 'residences'}>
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
