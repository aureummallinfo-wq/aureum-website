'use client';

import Image from 'next/image';
import Link from 'next/link';
import { forwardRef, useEffect, useRef, useState, type CSSProperties } from 'react';
import { calcHref, formatPKR, formatSqFt, type PricedUnit } from '@/features/payment-plans/units';
import { APARTMENT_TYPES } from '@/lib/project-facts';
import { SITE } from '@/lib/site';
import { APARTMENT_TERMS, CATEGORY_CHARGE_NOTE, EXPLORER_FLOOR_PLATE, EXPLORER_RESIDENCES, type ExplorerResidence } from '../experience-data';
import { HOME_PLANS } from '../home-plans';
import { homesPerFloor, RESIDENCE_SIZES, unitNumbers, type ResidenceSize } from '../residence-sizes';
import { ContactLine } from './ContactLine';
import { TimeSlider } from './TimeSlider';
import styles from './BuildingExplorer.module.css';

type ApartmentStageProps = {
  floor: number;
  residence: ExplorerResidence;
  size: ResidenceSize;
  onSizeChange: (sqFt: number) => void;
  /** Missing for sizes the price list does not price; the sales team quotes those. */
  pricedUnit?: PricedUnit;
  /** 0 is golden hour, 1 is night. */
  timeOfDay: number;
  onTimeOfDayChange: (value: number) => void;
  /** True while the room viewer is open on top, so the residence can't be reached behind it. */
  inert?: boolean;
  onResidenceChange: (id: ExplorerResidence['id']) => void;
  onRoomOpen: (roomIndex: number) => void;
};

type HomeView = '3d' | 'above' | 'plan';

const HOME_VIEWS: readonly { id: HomeView; label: string }[] = [
  { id: '3d', label: '3D view' },
  { id: 'above', label: 'From above' },
  { id: 'plan', label: 'Floor plan' },
];

/** A WhatsApp enquiry that already names the floor and home, so sales can answer without a back-and-forth. */
function enquiryHref(floor: number, title: string, size: ResidenceSize, unit?: PricedUnit) {
  const category = unit?.row.unitCategory && !size.glass ? ` (${unit.row.unitCategory.toLowerCase()} category)` : '';
  const message = `Hi Aureum team, I'm interested in a ${formatSqFt(size.sqFt)} ${title.toLowerCase()}${category} on floor ${floor}. Please share availability and the payment plan.`;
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
  { floor, residence, size, onSizeChange, pricedUnit, timeOfDay, onTimeOfDayChange, inert, onResidenceChange, onRoomOpen },
  ref,
) {
  const [plateOpen, setPlateOpen] = useState(false);
  const plateButtonRef = useRef<HTMLButtonElement>(null);
  const type = APARTMENT_TYPES.find((item) => item.id === residence.typeId);
  const [homeView, setHomeView] = useState<HomeView>('3d');
  const isDrawnSize = size.sqFt === residence.layoutSqFt;
  const homePlan = HOME_PLANS[size.sqFt];
  // A home drawn in 3D opens on its cutaway and can switch to its plan; every other size shows its own plan.
  const canSwitch = isDrawnSize && residence.visual === '3d' && Boolean(homePlan);
  const view: HomeView = canSwitch ? homeView : 'plan';
  const views = HOME_VIEWS.filter((item) => item.id !== 'above' || residence.fromAbove);
  // Undefined while the 3D cutaway is showing.
  const flatView = view === 'above' ? residence.fromAbove : view === 'plan' ? homePlan : undefined;
  const visual = !flatView ? '3d' : view === 'above' ? 'above' : 'home-plan';
  // Signature Glass homes have no renders of their own yet, so they show their plan without room pictures.
  const markers = (size.glass ? [] : residence.rooms).map((room, index) => {
    const spot = flatView?.spots[index];
    return { room, x: spot?.[0] ?? room.hotspot.x, y: spot?.[1] ?? room.hotspot.y };
  });
  const sizes = RESIDENCE_SIZES[residence.id];
  const title = size.glass ? 'Signature Glass Apartment' : residence.title;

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
            <small>{homesPerFloor(unit.id)} per floor</small>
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
          data-visual={visual}
          key={`${residence.id}-${flatView?.image ?? 'cutaway'}`}
          style={{ '--cutaway-ratio': flatView?.ratio ?? residence.cutawayRatio } as CSSProperties}
        >
          <Image
            src={flatView?.image ?? residence.cutaway}
            alt={visual === 'home-plan'
              ? `Floor plan of the ${formatSqFt(size.sqFt)} Aureum ${title.toLowerCase()}, with room sizes`
              : visual === 'above' ? `Representative ${title.toLowerCase()} seen from above` : residence.cutawayAlt}
            fill
            sizes="(max-width: 760px) 94vw, 62vw"
          />
          <div className={styles.cutawayLights} aria-hidden="true">
            {markers.map(({ room, x, y }) => (
              <i key={room.id} style={{ '--hotspot-x': `${x}%`, '--hotspot-y': `${y}%` } as CSSProperties} />
            ))}
          </div>
          {markers.map(({ room, x, y }, index) => {
            const number = String(index + 1).padStart(2, '0');
            return (
              <button
                className={styles.roomMarker}
                type="button"
                key={room.id}
                data-side={x > 60 ? 'left' : 'right'}
                style={{ '--hotspot-x': `${x}%`, '--hotspot-y': `${y}%` } as CSSProperties}
                aria-label={`Open room ${number}: ${room.label}`}
                onClick={() => onRoomOpen(index)}
              >
                {number}
                <span className={styles.markerTip} aria-hidden="true">
                  <span className={styles.markerThumb}>
                    <Image src={room.image} alt="" fill sizes="240px" />
                  </span>
                  <strong>{number} · {room.label}</strong>
                  {room.size && isDrawnSize ? <small className={styles.markerSize}>{room.size}</small> : null}
                  <span>{room.description}</span>
                  <em>Click to open · Look around</em>
                </span>
              </button>
            );
          })}
          {visual === 'home-plan' ? <span className={styles.planBadge}>{formatSqFt(size.sqFt)} plan · room sizes</span> : null}
        </div>
      </div>

      <aside className={styles.unitPanel}>
        <p className={styles.cardIndex}>
          Floor {floor}
          {pricedUnit?.row.unitCategory ? ` · ${pricedUnit.row.unitCategory} category` : ''}
        </p>
        <h2 className={styles.swapIn} key={title}>{title}</h2>
        {type ? <p className={styles.unitIdeal}>Ideal for {type.idealFor.charAt(0).toLowerCase()}{type.idealFor.slice(1)}</p> : null}
        <div className={styles.sizeChips} role="group" aria-label="Choose a size in square feet">
          {sizes.map((item) => (
            <button key={item.sqFt} type="button" aria-pressed={item.sqFt === size.sqFt} onClick={() => onSizeChange(item.sqFt)}>
              {item.sqFt.toLocaleString('en-PK')}
            </button>
          ))}
          <span aria-hidden="true">sq ft</span>
        </div>
        {canSwitch ? (
          <div className={styles.viewSwitch} role="group" aria-label="Choose a view of the home">
            {views.map((item) => (
              <button key={item.id} type="button" aria-pressed={item.id === view} onClick={() => setHomeView(item.id)}>{item.label}</button>
            ))}
          </div>
        ) : null}
        <dl className={styles.unitFacts}>
          <div><dt>{size.units.length > 1 ? 'Units' : 'Unit'}</dt><dd>{unitNumbers(floor, size.units)}</dd></div>
          {size.rooms.map(([name, dimensions]) => (
            <div key={name}><dt>{name}</dt><dd>{dimensions}</dd></div>
          ))}
          <div><dt>Price</dt><dd>{pricedUnit ? `From ${formatPKR(pricedUnit.row.totalPrice)}` : 'On request'}</dd></div>
          {pricedUnit ? (
            <>
              <div><dt>Booking 10%</dt><dd>{formatPKR(pricedUnit.row.booking)}</dd></div>
              <div><dt>Confirmation 15%</dt><dd>{formatPKR(pricedUnit.row.confirmation)}</dd></div>
              <div><dt>55 monthly × 1%</dt><dd>{formatPKR(pricedUnit.row.monthlyInstallment)}</dd></div>
              <div><dt>Completion 20%</dt><dd>{formatPKR(pricedUnit.row.completion)}</dd></div>
            </>
          ) : null}
        </dl>
        <p className={styles.unitTerms}>{pricedUnit ? '' : '10% booking, 15% confirmation, 55 monthly instalments of 1%, 20% on completion. '}{CATEGORY_CHARGE_NOTE} {APARTMENT_TERMS}</p>
        <ContactLine />
        <div className={styles.unitActions}>
          <Link className={styles.ghostPill} href={`/payment-plans/apartments${pricedUnit ? calcHref(pricedUnit.id) : ''}`}>Payment plan</Link>
          <a className={styles.enterPill} href={enquiryHref(floor, title, size, pricedUnit)} target="_blank" rel="noopener noreferrer">Enquire</a>
        </div>
      </aside>

      <TimeSlider value={timeOfDay} onChange={onTimeOfDayChange} />

      <p className={styles.artistNote}>Representative layout and imagery. Prices and availability are subject to final confirmation.</p>

      {plateOpen ? <FloorPlateDialog floor={floor} onClose={() => { setPlateOpen(false); plateButtonRef.current?.focus({ preventScroll: true }); }} /> : null}
    </div>
  );
});
