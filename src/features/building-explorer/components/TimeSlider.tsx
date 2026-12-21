'use client';

import { useId, type CSSProperties } from 'react';
import styles from './BuildingExplorer.module.css';

const DAY_START_MINUTES = 17 * 60; // 5:00 PM, golden hour
const DAY_SPAN_MINUTES = 5.5 * 60; // to 10:30 PM

export function formatTimeOfDay(value: number) {
  const minutes = Math.round((DAY_START_MINUTES + value * DAY_SPAN_MINUTES) / 15) * 15;
  const hours24 = Math.floor(minutes / 60) % 24;
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${hours12}:${String(minutes % 60).padStart(2, '0')} ${hours24 < 12 ? 'AM' : 'PM'}`;
}

type TimeSliderProps = {
  /** 0 is golden hour, 1 is night. */
  value: number;
  onChange: (value: number) => void;
  className?: string;
};

/** Sun-to-moon slider shared by the tower and the residence views. */
export function TimeSlider({ value, onChange, className }: TimeSliderProps) {
  const id = useId();
  const label = formatTimeOfDay(value);
  return (
    <div className={`${styles.timeSlider} ${className ?? ''}`} style={{ '--night': value } as CSSProperties}>
      <output className={styles.timeBubble} htmlFor={id}>{label}</output>
      <svg aria-hidden="true" viewBox="0 0 20 20" width="16" height="16">
        <circle cx="10" cy="10" r="3.6" fill="currentColor" />
        <path d="M10 1.5v2.4M10 16.1v2.4M1.5 10h2.4M16.1 10h2.4M4 4l1.7 1.7M14.3 14.3 16 16M4 16l1.7-1.7M14.3 5.7 16 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
      <input
        id={id}
        type="range"
        min={0}
        max={100}
        step={1}
        value={Math.round(value * 100)}
        aria-label="Time of day"
        aria-valuetext={label}
        onChange={(event) => onChange(Number(event.target.value) / 100)}
      />
      <svg aria-hidden="true" viewBox="0 0 20 20" width="15" height="15">
        <path d="M15.5 12.6A6.5 6.5 0 0 1 7.4 4.5a6.5 6.5 0 1 0 8.1 8.1Z" fill="currentColor" />
      </svg>
    </div>
  );
}
