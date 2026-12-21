'use client';

import Image from 'next/image';
import Link from 'next/link';
import { forwardRef, useId, type CSSProperties } from 'react';
import { calcHref, formatPKR, type PricedUnit } from '@/features/payment-plans/units';
import { EXPLORER_RESIDENCES, type ExplorerResidence } from '../experience-data';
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

const DAY_START_MINUTES = 17 * 60; // 5:00 PM, golden hour
const DAY_SPAN_MINUTES = 5.5 * 60; // to 10:30 PM

function formatTimeOfDay(value: number) {
  const minutes = Math.round((DAY_START_MINUTES + value * DAY_SPAN_MINUTES) / 15) * 15;
  const hours24 = Math.floor(minutes / 60) % 24;
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${hours12}:${String(minutes % 60).padStart(2, '0')} ${hours24 < 12 ? 'AM' : 'PM'}`;
}

export const ApartmentStage = forwardRef<HTMLDivElement, ApartmentStageProps>(function ApartmentStage(
  { residence, pricedUnit, timeOfDay, onTimeOfDayChange, inert, onResidenceChange, onRoomOpen },
  ref,
) {
  const timeLabel = formatTimeOfDay(timeOfDay);
  const timeId = useId();

  return (
    <div
      className={`${styles.stage} ${styles.apartmentStage}`}
      ref={ref}
      data-stage="layout"
      inert={inert}
      style={{ '--night': timeOfDay } as CSSProperties}
    >
      <div className={styles.apartmentBackdrop} aria-hidden="true" />
      {/* Warm room light spilling from the plan, so the residence sits in its own glow. */}
      <div className={styles.apartmentAmbient} aria-hidden="true" />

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
        <div
          className={styles.cutawayImage}
          key={residence.id}
          style={{ '--cutaway-ratio': residence.cutawayRatio } as CSSProperties}
        >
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
                  <span className={styles.markerThumb}>
                    <Image src={room.image} alt="" fill sizes="240px" />
                  </span>
                  <strong>{number} · {room.label}</strong>
                  <span>{room.description}</span>
                  <em>Click to open · 180° view</em>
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

      <div className={styles.timeSlider}>
        <output className={styles.timeBubble} htmlFor={timeId} style={{ '--night': timeOfDay } as CSSProperties}>{timeLabel}</output>
        <svg aria-hidden="true" viewBox="0 0 20 20" width="16" height="16">
          <circle cx="10" cy="10" r="3.6" fill="currentColor" />
          <path d="M10 1.5v2.4M10 16.1v2.4M1.5 10h2.4M16.1 10h2.4M4 4l1.7 1.7M14.3 14.3 16 16M4 16l1.7-1.7M14.3 5.7 16 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
        <input
          id={timeId}
          type="range"
          min={0}
          max={100}
          step={1}
          value={Math.round(timeOfDay * 100)}
          aria-label="Time of day"
          aria-valuetext={timeLabel}
          onChange={(event) => onTimeOfDayChange(Number(event.target.value) / 100)}
        />
        <svg aria-hidden="true" viewBox="0 0 20 20" width="15" height="15">
          <path d="M15.5 12.6A6.5 6.5 0 0 1 7.4 4.5a6.5 6.5 0 1 0 8.1 8.1Z" fill="currentColor" />
        </svg>
      </div>

      <p className={styles.artistNote}>Representative layout and imagery. Prices and availability are subject to final confirmation.</p>
    </div>
  );
});
