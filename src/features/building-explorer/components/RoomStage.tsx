'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { ExplorerRoom } from '../experience-data';
import styles from './BuildingExplorer.module.css';

type RoomStageProps = {
  /** Where the room is, e.g. "Floor 8 · Studio Apartment · Room "; the room number follows it directly. */
  context: string;
  room: ExplorerRoom;
  roomIndex: number;
  roomCount: number;
  reducedMotion: boolean;
  onMove: (direction: -1 | 1) => void;
  onClose: () => void;
};

/** Width of the visible arc in the viewer, shown on the compass as the view turns. */
const VIEW_ARC = 120;
const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** Room viewer: a rounded card over the residence, with a drag-to-look image and a compass. */
export function RoomStage({ context, room, roomIndex, roomCount, reducedMotion, onMove, onClose }: RoomStageProps) {
  const [pan, setPan] = useState(reducedMotion ? 0.5 : 0.28);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ x: number; pan: number; width: number } | null>(null);

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
  }, []);

  // Each room opens with a slow cinematic turn from the left of the view towards its centre.
  useEffect(() => {
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      if (reducedMotion) {
        setPan(0.5);
        return;
      }
      const progress = Math.min(1, (now - start) / 1800);
      const eased = 1 - (1 - progress) ** 3;
      setPan(0.28 + 0.22 * eased);
      if (progress < 1 && !drag.current) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [reducedMotion, room.id]);

  const heading = Math.round(60 + pan * VIEW_ARC);
  const number = String(roomIndex + 1).padStart(2, '0');

  return (
    <div className={styles.roomLayer}>
      <button className={styles.roomScrim} type="button" tabIndex={-1} aria-label="Close room view" onClick={onClose} />
      <div
        className={styles.roomDialog}
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={`${room.label}, room ${number}`}
      >
        <div
          className={styles.roomViewport}
          role="slider"
          tabIndex={0}
          aria-label="Look around the room"
          aria-valuemin={60}
          aria-valuemax={60 + VIEW_ARC}
          aria-valuenow={heading}
          aria-valuetext={`${heading} degrees`}
          style={{ '--pan': pan } as CSSProperties}
          onKeyDown={(event) => {
            if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
            // Arrow keys on the viewer turn the view; elsewhere they change room.
            event.preventDefault();
            setPan((value) => clamp(value + (event.key === 'ArrowLeft' ? -0.08 : 0.08)));
          }}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = { x: event.clientX, pan, width: event.currentTarget.clientWidth };
          }}
          onPointerMove={(event) => {
            if (!drag.current) return;
            const delta = (event.clientX - drag.current.x) / drag.current.width;
            setPan(clamp(drag.current.pan - delta * 1.4));
          }}
          onPointerUp={() => { drag.current = null; }}
          onPointerCancel={() => { drag.current = null; }}
        >
          <div className={styles.roomPan} key={room.id}>
            <Image
              className={styles.roomImage}
              src={room.image}
              alt={room.imageAlt}
              fill
              priority
              sizes="(max-width: 760px) 140vw, 1300px"
              draggable={false}
            />
          </div>

          <div className={styles.compass} aria-hidden="true">
            <span style={{ '--heading': `${heading}deg` } as CSSProperties} />
            <strong>{heading}°<small>of 180° · live view</small></strong>
          </div>

          <button className={styles.roomClose} type="button" ref={closeRef} onClick={onClose} aria-label="Close room view">
            <svg aria-hidden="true" viewBox="0 0 12 12" width="12" height="12"><path d="m2.5 2.5 7 7m0-7-7 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          </button>
          <p className={styles.dragHint} aria-hidden="true">Drag to look around</p>
        </div>

        <div className={styles.roomFooter}>
          <div className={styles.roomCaption} aria-live="polite">
            <small>{context}{number}</small>
            <p className={styles.swapIn} key={room.id}>
              <strong>{room.label}{room.size ? <em>{room.size}</em> : null}</strong>
              <span>{room.description}</span>
            </p>
          </div>
          <div className={styles.roomFooterActions}>
            <div className={styles.roomStepper}>
              <button type="button" onClick={() => onMove(-1)} aria-label="Previous room">
                <svg aria-hidden="true" viewBox="0 0 12 12" width="12" height="12"><path d="M7.5 2.5 4 6l3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
              </button>
              <span>{roomIndex + 1} / {roomCount}</span>
              <button type="button" onClick={() => onMove(1)} aria-label="Next room">
                <svg aria-hidden="true" viewBox="0 0 12 12" width="12" height="12"><path d="M4.5 2.5 8 6 4.5 9.5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
              </button>
            </div>
            <Link className={styles.bookPill} href="/book-site-visit">Book a site visit</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
