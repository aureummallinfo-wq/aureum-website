'use client';

import Image from 'next/image';
import Link from 'next/link';
import { forwardRef } from 'react';
import { calcHref } from '@/features/payment-plans/units';
import type { ExplorerResidence, ExplorerRoom } from '../experience-data';
import styles from './BuildingExplorer.module.css';

type RoomStageProps = {
  floor: number;
  residence: ExplorerResidence;
  room: ExplorerRoom;
  roomIndex: number;
  onMove: (direction: -1 | 1) => void;
  onRoomSelect: (index: number) => void;
  onBack: () => void;
};

export const RoomStage = forwardRef<HTMLDivElement, RoomStageProps>(function RoomStage(
  { floor, residence, room, roomIndex, onMove, onRoomSelect, onBack },
  ref,
) {
  return (
    <div className={`${styles.stage} ${styles.roomStage}`} ref={ref} data-stage="room">
      <Image
        key={room.id}
        className={styles.roomImage}
        src={room.image}
        alt={room.imageAlt}
        fill
        priority
        sizes="100vw"
        style={{ objectPosition: room.imagePosition ?? 'center' }}
      />
      <div className={styles.roomShade} aria-hidden="true" />

      <div className={styles.roomTopbar}>
        <button className={styles.roomBack} type="button" onClick={onBack}>Back to layout</button>
        <p>Floor {floor} · {residence.title}</p>
      </div>

      <div className={styles.roomCopy} aria-live="polite">
        <p className={styles.kicker}>Inside Aureum</p>
        <h2 className={styles.swapIn} key={`${room.id}-title`}>{room.label}</h2>
        <p className={styles.swapIn} key={`${room.id}-copy`}>{room.description}</p>
        <div className={styles.roomActions}>
          <Link className={styles.lightAction} href={`/payment-plans/apartments${calcHref(residence.priceUnitId)}`}>Payment plan</Link>
          <Link className={styles.lightAction} href="/book-site-visit">Book a site visit</Link>
        </div>
      </div>

      <div className={styles.roomNavigation}>
        <button type="button" onClick={() => onMove(-1)}>Previous room</button>
        <div className={styles.roomDots} role="tablist" aria-label="Residence rooms">
          {residence.rooms.map((item, index) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-label={`Show ${item.label}`}
              aria-selected={index === roomIndex}
              data-selected={index === roomIndex || undefined}
              onClick={() => onRoomSelect(index)}
            />
          ))}
        </div>
        <button type="button" onClick={() => onMove(1)}>Next room</button>
      </div>

      <p className={styles.artistNote}>Artist&apos;s impression. Interior concepts and finishes are illustrative.</p>
    </div>
  );
});
