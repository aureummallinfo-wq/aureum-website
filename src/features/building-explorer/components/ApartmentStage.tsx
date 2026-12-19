'use client';

import Image from 'next/image';
import Link from 'next/link';
import { forwardRef, type CSSProperties } from 'react';
import { calcHref, formatPKR, type PricedUnit } from '@/features/payment-plans/units';
import { EXPLORER_RESIDENCES, type ExplorerResidence } from '../experience-data';
import styles from './BuildingExplorer.module.css';

type ApartmentStageProps = {
  floor: number;
  residence: ExplorerResidence;
  pricedUnit: PricedUnit;
  onResidenceChange: (id: ExplorerResidence['id']) => void;
  onRoomOpen: (roomIndex: number) => void;
  onBack: () => void;
};

export const ApartmentStage = forwardRef<HTMLDivElement, ApartmentStageProps>(function ApartmentStage(
  { floor, residence, pricedUnit, onResidenceChange, onRoomOpen, onBack },
  ref,
) {
  return (
    <div className={`${styles.stage} ${styles.apartmentStage}`} ref={ref} data-stage="layout">
      <div className={styles.apartmentBackdrop} aria-hidden="true" />

      <div className={styles.layoutToolbar}>
        <button className={styles.textAction} type="button" onClick={onBack}>Back to building</button>
        <p>Floor {floor} · Representative residence layouts</p>
      </div>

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
            <span>{unit.label}</span>
            <small>{new Intl.NumberFormat('en-PK').format(unit.sizeSqFt)} sq ft</small>
          </button>
        ))}
      </div>

      <div className={styles.apartmentGrid}>
        <div className={styles.cutawayPanel}>
          <div className={styles.cutawayImage} key={residence.id}>
            <Image
              src={residence.cutaway}
              alt={residence.cutawayAlt}
              fill
              sizes="(max-width: 900px) 94vw, 68vw"
            />
            {residence.rooms.map((room, index) => (
              <button
                className={styles.roomHotspot}
                type="button"
                key={room.id}
                style={{ '--hotspot-x': `${room.hotspot.x}%`, '--hotspot-y': `${room.hotspot.y}%` } as CSSProperties}
                aria-label={`Open ${room.label}`}
                onClick={() => onRoomOpen(index)}
              >
                <span>{room.label}</span>
              </button>
            ))}
          </div>
          <p className={styles.hotspotHint}>Select a glowing point to enter the room</p>
        </div>

        <aside className={styles.unitPanel}>
          <p className={styles.cardIndex}>Selected residence</p>
          <h2 className={styles.swapIn} key={`${residence.id}-title`}>{residence.title}</h2>
          <p className={styles.swapIn} key={`${residence.id}-copy`}>{residence.detail}</p>
          <dl className={styles.unitFacts}>
            <div><dt>Size</dt><dd>{new Intl.NumberFormat('en-PK').format(pricedUnit.row.sizeSqFt)} sq ft</dd></div>
            <div><dt>Category</dt><dd>{pricedUnit.row.unitCategory ?? 'Apartment'}</dd></div>
            <div><dt>Starting price</dt><dd>{formatPKR(pricedUnit.row.totalPrice)}</dd></div>
            <div><dt>Booking</dt><dd>{formatPKR(pricedUnit.row.booking)}</dd></div>
            <div><dt>Monthly</dt><dd>{formatPKR(pricedUnit.row.monthlyInstallment)}</dd></div>
          </dl>
          <div className={styles.unitActions}>
            <button className={styles.primaryAction} type="button" onClick={() => onRoomOpen(0)}>Enter the residence</button>
            <Link className={styles.secondaryAction} href={`/payment-plans/apartments${calcHref(pricedUnit.id)}`}>View payment plan</Link>
          </div>
          <p className={styles.unitNote}>Representative layout and imagery. Prices and availability are subject to final confirmation.</p>
        </aside>
      </div>
    </div>
  );
});
