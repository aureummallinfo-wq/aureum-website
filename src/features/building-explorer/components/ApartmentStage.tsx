'use client';

import Image from 'next/image';
import Link from 'next/link';
import { forwardRef, useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { calcHref, formatPKR, type PricedUnit } from '@/features/payment-plans/units';
import { APARTMENT_TYPES } from '@/lib/project-facts';
import { SITE } from '@/lib/site';
import { EXPLORER_FLOOR_PLATE, EXPLORER_RESIDENCES, type ExplorerResidence } from '../experience-data';
import styles from './BuildingExplorer.module.css';

type ApartmentStageProps = {
  floor: number;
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

const sqFt = (value: number) => `${new Intl.NumberFormat('en-PK').format(value)} sq ft`;

/** A WhatsApp enquiry that already names the floor and home, so sales can answer without a back-and-forth. */
function enquiryHref(floor: number, residence: ExplorerResidence, unit: PricedUnit) {
  const category = unit.row.unitCategory ? ` (${unit.row.unitCategory.toLowerCase()} category)` : '';
  const message = `Hi Aureum team, I'm interested in a ${sqFt(unit.row.sizeSqFt)} ${residence.title.toLowerCase()}${category} on floor ${floor}. Please share availability and the payment plan.`;
  return `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

/** The approved typical floor in a dialog, so buyers can see where homes sit around the courtyard. */
function FloorPlateDialog({ floor, onClose }: { floor: number; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
  }, []);
  return (
    <div
      className={styles.plateLayer}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return;
        event.preventDefault();
        onClose();
      }}
    >
      <button className={styles.roomScrim} type="button" tabIndex={-1} aria-label="Close floor plan" onClick={onClose} />
      <div className={styles.plateDialog} role="dialog" aria-modal="true" aria-label={`Typical residential floor, floor ${floor}`}>
        <div className={styles.plateImage} style={{ aspectRatio: EXPLORER_FLOOR_PLATE.aspectRatio }}>
          <Image src={EXPLORER_FLOOR_PLATE.image} alt={EXPLORER_FLOOR_PLATE.imageAlt} fill sizes="(max-width: 760px) 96vw, 1100px" />
        </div>
        <div className={styles.plateFooter}>
          <div>
            <small>Floor {floor} · typical residential layout</small>
            <strong>Homes around an open-to-sky courtyard</strong>
            <span>Every residential floor from 6 to 12 follows this plan. Apartment numbers are shown for the 6th floor (601 to 643); offices sit on the right, beside their own entrance lobby.</span>
          </div>
          <button className={styles.roomClose} type="button" ref={closeRef} onClick={onClose} aria-label="Close floor plan">
            <svg aria-hidden="true" viewBox="0 0 12 12" width="12" height="12"><path d="m2.5 2.5 7 7m0-7-7 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          </button>
        </div>
      </div>
    </div>
  );
}

function formatTimeOfDay(value: number) {
  const minutes = Math.round((DAY_START_MINUTES + value * DAY_SPAN_MINUTES) / 15) * 15;
  const hours24 = Math.floor(minutes / 60) % 24;
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${hours12}:${String(minutes % 60).padStart(2, '0')} ${hours24 < 12 ? 'AM' : 'PM'}`;
}

export const ApartmentStage = forwardRef<HTMLDivElement, ApartmentStageProps>(function ApartmentStage(
  { floor, residence, pricedUnit, timeOfDay, onTimeOfDayChange, inert, onResidenceChange, onRoomOpen },
  ref,
) {
  const timeLabel = formatTimeOfDay(timeOfDay);
  const timeId = useId();
  const [plateOpen, setPlateOpen] = useState(false);
  const type = APARTMENT_TYPES.find((item) => item.id === residence.typeId);
  const isPlan = residence.visual === 'plan';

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
            <small>{sqFt(unit.sizeSqFt)}</small>
          </button>
        ))}
      </div>

      <button className={styles.wholeFloorPill} type="button" onClick={() => setPlateOpen(true)}>
        <svg aria-hidden="true" viewBox="0 0 16 16" width="14" height="14"><path d="M2 2h12v12H2zM2 7h5V2M9 14V9h5" fill="none" stroke="currentColor" strokeWidth="1.3" /></svg>
        See the whole floor
      </button>

      <div className={styles.planArea}>
        {/* The roof panel lifts away as the floor opens, revealing the residence from above. */}
        <div className={styles.roofLift} aria-hidden="true" key={`roof-${residence.id}`} />
        <div
          className={styles.cutawayImage}
          data-visual={residence.visual}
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
                  {room.size ? <small className={styles.markerSize}>{room.size}</small> : null}
                  <span>{room.description}</span>
                  <em>Click to open · 180° view</em>
                </span>
              </button>
            );
          })}
          {isPlan ? <span className={styles.planBadge}>Approved plan · room sizes</span> : null}
        </div>
      </div>

      <aside className={styles.unitPanel}>
        <p className={styles.cardIndex}>
          Floor {floor}
          {pricedUnit.row.unitCategory ? ` · ${pricedUnit.row.unitCategory} category` : ''}
        </p>
        <h2 className={styles.swapIn} key={`${residence.id}-title`}>{residence.title}</h2>
        {type ? <p className={styles.unitIdeal}>Ideal for {type.idealFor.charAt(0).toLowerCase()}{type.idealFor.slice(1)}</p> : null}
        <dl className={styles.unitFacts}>
          <div><dt>Size</dt><dd>{sqFt(pricedUnit.row.sizeSqFt)}</dd></div>
          <div><dt>Price</dt><dd>{formatPKR(pricedUnit.row.totalPrice)}</dd></div>
          <div><dt>Rate</dt><dd>{formatPKR(pricedUnit.row.ratePerSqFt)} / sq ft</dd></div>
          <div><dt>Booking</dt><dd>{formatPKR(pricedUnit.row.booking)}</dd></div>
          <div><dt>Monthly</dt><dd>{formatPKR(pricedUnit.row.monthlyInstallment)}</dd></div>
        </dl>
        <div className={styles.unitActions}>
          <Link className={styles.ghostPill} href={`/payment-plans/apartments${calcHref(pricedUnit.id)}`}>Payment plan</Link>
          <a className={styles.enterPill} href={enquiryHref(floor, residence, pricedUnit)} target="_blank" rel="noopener noreferrer">Enquire</a>
        </div>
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

      {plateOpen ? <FloorPlateDialog floor={floor} onClose={() => setPlateOpen(false)} /> : null}
    </div>
  );
});
