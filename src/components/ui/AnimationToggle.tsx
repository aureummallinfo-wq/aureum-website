'use client';

import { useEffect, useSyncExternalStore } from 'react';

const STORAGE_KEY = 'aureum-animations';
const CHANGE_EVENT = 'aureum-animations-change';

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function readDisabled() {
  return localStorage.getItem(STORAGE_KEY) === 'off';
}

export function AnimationToggle() {
  // The saved choice lives in localStorage, so read it as an external store (false on the server).
  const disabled = useSyncExternalStore(subscribe, readDisabled, () => false);

  useEffect(() => {
    document.documentElement.classList.toggle('animationsOff', disabled);
  }, [disabled]);

  function toggle() {
    localStorage.setItem(STORAGE_KEY, disabled ? 'on' : 'off');
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }

  return (
    <button
      type="button"
      className="animationToggle"
      onClick={toggle}
      aria-pressed={disabled}
      title={disabled ? 'Enable animations' : 'Reduce animations'}
      suppressHydrationWarning
    >
      <span aria-hidden="true">{disabled ? '▶' : '❚❚'}</span>
      <span className="animationToggleLabel">{disabled ? 'Enable' : 'Pause'} animations</span>
    </button>
  );
}
