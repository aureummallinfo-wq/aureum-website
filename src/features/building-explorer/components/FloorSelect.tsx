'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { EXPLORER_FLOORS } from '../experience-data';
import styles from './BuildingExplorer.module.css';

type FloorSelectProps = {
  floor: number;
  /** True while the arrival view is showing, so the pill reads "Arrival" instead of a floor. */
  arrival?: boolean;
  onChange: (floor: number) => void;
  onArrival: () => void;
};

const TOP_FLOOR = EXPLORER_FLOORS[0]?.number;
const BOTTOM_FLOOR = EXPLORER_FLOORS[EXPLORER_FLOORS.length - 1]?.number;

/** "Choose a floor" pill with a drop-down list of the residential levels, highest first. */
export function FloorSelect({ floor, arrival, onChange, onArrival }: FloorSelectProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  return (
    <div
      className={styles.floorSelect}
      ref={rootRef}
      data-open={open || undefined}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          event.preventDefault();
          setOpen(false);
          buttonRef.current?.focus();
        }
      }}
    >
      <button
        ref={buttonRef}
        className={styles.floorSelectButton}
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((value) => !value)}
      >
        <span>Choose a floor</span>
        <strong>{arrival ? 'Arrival' : floor}</strong>
        <svg aria-hidden="true" viewBox="0 0 12 12" width="10" height="10"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
      </button>
      <div className={styles.floorSelectMenu} id={listId} hidden={!open}>
        <p>Choose a floor</p>
        <div className={styles.floorGroup}>
          <span>Residences</span>
          <small>{BOTTOM_FLOOR}–{TOP_FLOOR}</small>
        </div>
        <ul>
          {EXPLORER_FLOORS.map((item) => (
            <li key={item.number}>
              <button
                type="button"
                aria-pressed={!arrival && item.number === floor}
                data-selected={(!arrival && item.number === floor) || undefined}
                onClick={() => {
                  onChange(item.number);
                  setOpen(false);
                  buttonRef.current?.focus();
                }}
              >
                <span>Floor {item.number}</span>
                <small>Studio · 2 Bed</small>
              </button>
            </li>
          ))}
        </ul>
        <button
          className={styles.floorGroup}
          type="button"
          data-selected={arrival || undefined}
          onClick={() => {
            onArrival();
            setOpen(false);
            buttonRef.current?.focus();
          }}
        >
          <span>Arrival · Mall</span>
          <small>G</small>
        </button>
      </div>
    </div>
  );
}
