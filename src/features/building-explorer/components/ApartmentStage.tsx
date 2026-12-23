'use client';

import Image from 'next/image';
import Link from 'next/link';
import { forwardRef, useEffect, useRef, useState, type CSSProperties } from 'react';
import { calcHref, formatPKR, formatSqFt, type PricedUnit } from '@/features/payment-plans/units';
import { APARTMENT_TYPES } from '@/lib/project-facts';
import { SITE } from '@/lib/site';
import { EXPLORER_FLOOR_PLATE, EXPLORER_RESIDENCES, type ExplorerResidence } from '../experience-data';
import { TimeSlider } from './TimeSlider';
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

/** A WhatsApp enquiry that already names the floor and home, so sales can answer without a back-and-forth. */
function enquiryHref(floor: number, residence: ExplorerResidence, unit: PricedUnit) {
  const category = unit.row.unitCategory ? ` (${unit.row.unitCategory.toLowerCase()} category)` : '';
  const message = `Hi Aureum team, I'm interested in a ${formatSqFt(unit.row.sizeSqFt)} ${residence.title.toLowerCase()}${category} on floor ${floor}. Please share availability and the payment plan.`;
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
      <div className={styles.plateDialog} tabIndex={-1} role="dialog" aria-modal="true" aria-label={`Typical residential floor, floor ${floor}`}>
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

export const ApartmentStage = forwardRef<HTMLDivElement, ApartmentStageProps>(function ApartmentStage(
  { floor, residence, pricedUnit, timeOfDay, onTimeOfDayChange, inert, onResidenceChange, onRoomOpen },
  ref,
) {
  const [plateOpen, setPlateOpen] = useState(false);
  const plateButtonRef = useRef<HTMLButtonElement>(null);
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
            <small>{formatSqFt(unit.sizeSqFt)}</small>
          </button>
        ))}
      </div>

      <button className={styles.wholeFloorPill} type="button" ref={plateButtonRef} onClick={() => setPlateOpen(true)}>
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
                  <em>Click to open · Look around</em>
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
          <div><dt>Size</dt><dd>{formatSqFt(pricedUnit.row.sizeSqFt)}</dd></div>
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

      <TimeSlider value={timeOfDay} onChange={onTimeOfDayChange} />

      <p className={styles.artistNote}>Representative layout and imagery. Prices and availability are subject to final confirmation.</p>

      {plateOpen ? <FloorPlateDialog floor={floor} onClose={() => { setPlateOpen(false); plateButtonRef.current?.focus({ preventScroll: true }); }} /> : null}
    </div>
  );
});
