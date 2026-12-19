'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { EXPLORER_FLOORS } from '../experience-data';
import styles from './BuildingExplorer.module.css';

type FloorSelectProps = {
  floor: number;
  onChange: (floor: number) => void;
};

/** "Choose a floor" pill with a drop-down list of the residential levels, highest first. */
export function FloorSelect({ floor, onChange }: FloorSelectProps) {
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
        <strong>{floor}</strong>
        <svg aria-hidden="true" viewBox="0 0 12 12" width="10" height="10"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
      </button>
      <div className={styles.floorSelectMenu} id={listId} hidden={!open}>
        <p>Residential levels</p>
        <ul>
          {EXPLORER_FLOORS.map((item) => (
            <li key={item.number}>
              <button
                type="button"
                aria-pressed={item.number === floor}
                data-selected={item.number === floor || undefined}
                onClick={() => {
                  onChange(item.number);
                  setOpen(false);
                  buttonRef.current?.focus();
                }}
              >
                <span>Floor {item.number}</span>
                <small>Residences</small>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
