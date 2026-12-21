'use client';

import Image from 'next/image';
import Link from 'next/link';
import { forwardRef, type CSSProperties } from 'react';
import { calcHref, formatPKR, type PricedUnit } from '@/features/payment-plans/units';
import { EXPLORER_RESIDENCES, type ExplorerResidence } from '../experience-data';
import { TimeSlider } from './TimeSlider';
import styles from './BuildingExplorer.module.css';

type ApartmentStageProps = {
  residence: ExplorerResidence;
  pricedUnit: PricedUnit;
  /** 0 is golden hour, 1 is night. */
  timeOfDay: number;
  onTimeOfDayChange: (value: number) => void;
  /** True while the room viewer is open on top, so the residence can't be reached behind it. */
  inert?: boolean;
  onResidenceChange: (id: ExplorerResidence['id']) => void;
  onRoomOpen: (roomIndex: number) => void;
};

export const ApartmentStage = forwardRef<HTMLDivElement, ApartmentStageProps>(function ApartmentStage(
  { residence, pricedUnit, timeOfDay, onTimeOfDayChange, inert, onResidenceChange, onRoomOpen },
  ref,
) {

  return (
    <div
      className={`${styles.stage} ${styles.apartmentStage}`}
      ref={ref}
      data-stage="layout"
      inert={inert}
      style={{ '--night': timeOfDay } as CSSProperties}
    >
      <div className={styles.apartmentBackdrop} aria-hidden="true" />

      <div className={styles.unitTabs} role="tablist" aria-label="Choose a residence layout">
        {EXPLORER_RESIDENCES.map((unit) => (
          <button
            key={unit.id}
            type="button"
            role="tab"
            aria-selected={unit.id === residence.id}
            data-selected={unit.id === residence.id || undefined}
            onClick={() => onResidenceChange(unit.id)}
          >
            {unit.label}
            <small>{new Intl.NumberFormat('en-PK').format(unit.sizeSqFt)} sq ft</small>
          </button>
        ))}
      </div>

      <div className={styles.planArea}>
        {/* The roof panel lifts away as the floor opens, revealing the residence from above. */}
        <div className={styles.roofLift} aria-hidden="true" key={`roof-${residence.id}`} />
        <div className={styles.cutawayImage} key={residence.id}>
          <Image
            src={residence.cutaway}
            alt={residence.cutawayAlt}
            fill
            sizes="(max-width: 760px) 94vw, 62vw"
          />
          <div className={styles.cutawayLights} aria-hidden="true">
            {residence.rooms.map((room) => (
              <i key={room.id} style={{ '--hotspot-x': `${room.hotspot.x}%`, '--hotspot-y': `${room.hotspot.y}%` } as CSSProperties} />
            ))}
          </div>
          {residence.rooms.map((room, index) => {
            const number = String(index + 1).padStart(2, '0');
            return (
              <button
                className={styles.roomMarker}
                type="button"
                key={room.id}
                data-side={room.hotspot.x > 60 ? 'left' : 'right'}
                style={{ '--hotspot-x': `${room.hotspot.x}%`, '--hotspot-y': `${room.hotspot.y}%` } as CSSProperties}
                aria-label={`Open room ${number}: ${room.label}`}
                onClick={() => onRoomOpen(index)}
              >
                {number}
                <span className={styles.markerTip} aria-hidden="true">
                  <strong>{room.label}</strong>
                  <span>{room.description}</span>
                  <em>Click to open · Look around</em>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <aside className={styles.unitPanel}>
        <p className={styles.cardIndex}>Selected residence</p>
        <h2 className={styles.swapIn} key={`${residence.id}-title`}>{residence.title}</h2>
        <dl className={styles.unitFacts}>
          <div><dt>Size</dt><dd>{new Intl.NumberFormat('en-PK').format(pricedUnit.row.sizeSqFt)} sq ft</dd></div>
          <div><dt>From</dt><dd>{formatPKR(pricedUnit.row.totalPrice)}</dd></div>
          <div><dt>Booking</dt><dd>{formatPKR(pricedUnit.row.booking)}</dd></div>
          <div><dt>Monthly</dt><dd>{formatPKR(pricedUnit.row.monthlyInstallment)}</dd></div>
        </dl>
        <Link className={styles.ghostPill} href={`/payment-plans/apartments${calcHref(pricedUnit.id)}`}>View payment plan</Link>
      </aside>

      <TimeSlider value={timeOfDay} onChange={onTimeOfDayChange} />

      <p className={styles.artistNote}>Representative layout and imagery. Prices and availability are subject to final confirmation.</p>
    </div>
  );
});
