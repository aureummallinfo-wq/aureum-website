'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { ExplorerScene } from '../experience-data';
import styles from './BuildingExplorer.module.css';

type RoomStageProps = {
  /** Small caption above the scene title, such as "Floor 10 · Studio Apartment". */
  kicker: string;
  scenes: readonly ExplorerScene[];
  index: number;
  reducedMotion: boolean;
  onMove: (direction: -1 | 1) => void;
  onClose: () => void;
};

/** Width of the visible arc in the viewer, shown on the compass as the view turns. */
const VIEW_ARC = 120;
const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** Scene viewer: a rounded card over the stage, with a drag-to-look image and a compass. Used for rooms and building galleries. */
export function RoomStage({ kicker, scenes, index, reducedMotion, onMove, onClose }: RoomStageProps) {
  const room = scenes[index] ?? scenes[0];
  const [pan, setPan] = useState(reducedMotion ? 0.5 : 0.28);
  // The 360° tour is only loaded when asked for, so the 8K panorama never slows the page down.
  const [tourFor, setTourFor] = useState<string | null>(null);
  const showTour = Boolean(room.tour) && tourFor === room.id;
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
  const number = String(index + 1).padStart(2, '0');

  return (
    <div className={styles.roomLayer}>
      <button className={styles.roomScrim} type="button" tabIndex={-1} aria-label="Close viewer" onClick={onClose} />
      <div
        className={styles.roomDialog}
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={`${room.label}, ${number} of ${scenes.length}`}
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
            if (showTour) return;
            // Capturing the pointer would send the click to the viewer instead of the 360° and close buttons on it.
            if ((event.target as Element).closest('button')) return;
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

          {showTour && room.tour ? (
            <iframe
              className={styles.tourFrame}
              src={room.tour}
              title={`${room.label} 360° view`}
              allow="fullscreen; gyroscope; accelerometer; xr-spatial-tracking"
              allowFullScreen
            />
          ) : null}

          {room.tour ? (
            <button
              className={styles.tourToggle}
              type="button"
              aria-pressed={showTour}
              onClick={() => setTourFor(showTour ? null : room.id)}
            >
              {showTour ? 'Back to picture' : '360° view'}
            </button>
          ) : null}

          <div className={styles.compass} aria-hidden="true" hidden={showTour}>
            <span style={{ '--heading': `${heading}deg` } as CSSProperties} />
            <strong>{heading}°</strong>
          </div>

          <button className={styles.roomClose} type="button" ref={closeRef} onClick={onClose} aria-label="Close viewer">
            <svg aria-hidden="true" viewBox="0 0 12 12" width="12" height="12"><path d="m2.5 2.5 7 7m0-7-7 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          </button>
          {showTour ? null : <p className={styles.dragHint} aria-hidden="true">Drag to look around</p>}
        </div>

        <div className={styles.roomFooter}>
          <div className={styles.roomCaption} aria-live="polite">
            <small>{kicker} · {number}</small>
            <p className={styles.swapIn} key={room.id}>
              <strong>{room.label}{room.size ? <em>{room.size}</em> : null}</strong>
              <span>{room.description}</span>
            </p>
          </div>
          <div className={styles.roomFooterActions}>
            <div className={styles.roomStepper}>
              <button type="button" onClick={() => onMove(-1)} aria-label="Previous view">
                <svg aria-hidden="true" viewBox="0 0 12 12" width="12" height="12"><path d="M7.5 2.5 4 6l3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
              </button>
              <span>{index + 1} / {scenes.length}</span>
              <button type="button" onClick={() => onMove(1)} aria-label="Next view">
                <svg aria-hidden="true" viewBox="0 0 12 12" width="12" height="12"><path d="M4.5 2.5 8 6 4.5 9.5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
              </button>
            </div>
            {room.tour ? (
              <a className={styles.ghostPill} href={room.tour} target="_blank" rel="noopener noreferrer">Full-screen 360°</a>
            ) : null}
            <Link className={styles.bookPill} href="/book-site-visit">Book a site visit</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
