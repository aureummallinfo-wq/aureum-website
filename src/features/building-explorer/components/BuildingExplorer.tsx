'use client';

import { gsap } from 'gsap';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { PRICED_UNITS } from '@/features/payment-plans/units';
import { EXPLORER_RESIDENCES, type ExplorerResidence } from '../experience-data';
import { ApartmentStage } from './ApartmentStage';
import { BuildingStage } from './BuildingStage';
import { RoomStage } from './RoomStage';
import styles from './BuildingExplorer.module.css';

type ExplorerView = 'building' | 'layout' | 'room';

const STEP_LABELS: readonly { id: ExplorerView; label: string }[] = [
  { id: 'building', label: 'Building' },
  { id: 'layout', label: 'Residence' },
  { id: 'room', label: 'Rooms' },
];

/** Zoom towards the floor band the visitor picked, measured on screen so it matches the cropped image. */
function floorOrigin(stage: HTMLElement, floor: number) {
  const zone = stage.querySelector<HTMLElement>(`[data-floor="${floor}"]`);
  const stageBox = stage.getBoundingClientRect();
  const zoneBox = zone?.getBoundingClientRect();
  // The mobile picker hides the bands, so fall back to the tower's usual position.
  if (!zoneBox || zoneBox.width === 0 || stageBox.width === 0) return '31% 34%';
  const x = ((zoneBox.left + zoneBox.width / 2 - stageBox.left) / stageBox.width) * 100;
  // The band's level front face sits in the top half of its box; the sloped side face drops below it.
  const y = ((zoneBox.top + zoneBox.height * 0.3 - stageBox.top) / stageBox.height) * 100;
  return `${x.toFixed(1)}% ${y.toFixed(1)}%`;
}

/** Custom three-stage Aureum explorer: elevation, residence cutaway and interior rooms. */
export function BuildingExplorer() {
  const [view, setView] = useState<ExplorerView>('building');
  const [selectedFloor, setSelectedFloor] = useState(10);
  const [residenceId, setResidenceId] = useState<ExplorerResidence['id']>('studio');
  const [roomIndex, setRoomIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  const residence = useMemo(
    () => EXPLORER_RESIDENCES.find((item) => item.id === residenceId) ?? EXPLORER_RESIDENCES[0],
    [residenceId],
  );
  const pricedUnit = useMemo(
    () => PRICED_UNITS.find((item) => item.id === residence.priceUnitId),
    [residence.priceUnitId],
  );
  const room = residence.rooms[roomIndex] ?? residence.rooms[0];

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(preference.matches);
    update();
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage || reducedMotion) return;

    const fromScale = view === 'room' ? 1.08 : view === 'layout' ? 0.9 : 1.025;
    const context = gsap.context(() => {
      gsap.fromTo(
        stage,
        { autoAlpha: 0, scale: fromScale, y: view === 'layout' ? 26 : 0 },
        { autoAlpha: 1, scale: 1, y: 0, duration: 0.9, ease: 'power3.out', clearProps: 'transform' },
      );
    }, stage);
    return () => context.revert();
  }, [reducedMotion, view]);

  const moveRoom = useCallback((direction: -1 | 1) => {
    setRoomIndex((current) => (current + direction + residence.rooms.length) % residence.rooms.length);
  }, [residence.rooms.length]);

  const transitionTo = useCallback((next: ExplorerView) => {
    if (next === view || transitioning) return;
    const stage = stageRef.current;
    if (reducedMotion || !stage) {
      setView(next);
      return;
    }

    const movingForward = STEP_LABELS.findIndex((item) => item.id === next) > STEP_LABELS.findIndex((item) => item.id === view);
    const scale = movingForward ? (view === 'building' ? 1.34 : 1.16) : 0.94;
    const transformOrigin = view === 'building' ? floorOrigin(stage, selectedFloor) : '50% 55%';

    setTransitioning(true);
    gsap.to(stage, {
      autoAlpha: 0,
      scale,
      transformOrigin,
      duration: 0.68,
      ease: 'power3.inOut',
      onComplete: () => {
        setView(next);
        setTransitioning(false);
      },
    });
  }, [reducedMotion, selectedFloor, transitioning, view]);

  const goBack = useCallback(() => {
    if (view === 'room') transitionTo('layout');
    else if (view === 'layout') transitionTo('building');
  }, [transitionTo, view]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && view !== 'building') {
        event.preventDefault();
        goBack();
      }
      if (view === 'room' && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
        event.preventDefault();
        moveRoom(event.key === 'ArrowLeft' ? -1 : 1);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goBack, moveRoom, view]);

  if (!pricedUnit || !room) return null;

  return (
    <section className={styles.explorer} aria-label="Interactive Aureum building and residence explorer">
      <header className={styles.explorerChrome}>
        <div className={styles.explorerBrand}>
          <span aria-hidden="true">A</span>
          <p><strong>Aureum</strong><small>Interactive explorer</small></p>
        </div>
        <ol className={styles.progress} aria-label="Explorer progress">
          {STEP_LABELS.map((step, index) => {
            const current = STEP_LABELS.findIndex((item) => item.id === view);
            return (
              <li key={step.id} data-current={step.id === view || undefined} data-complete={index < current || undefined}>
                <span>{index + 1}</span>{step.label}
              </li>
            );
          })}
        </ol>
        <p className={styles.desktopHint}>{view === 'building' ? 'Hover a floor, then select it' : view === 'layout' ? 'Select a room hotspot' : 'Use the room controls to continue'}</p>
      </header>

      <div className={styles.stageViewport} aria-busy={transitioning}>
        {view === 'building' ? (
          <BuildingStage
            ref={stageRef}
            selectedFloor={selectedFloor}
            onFloorChange={setSelectedFloor}
            onFloorOpen={() => transitionTo('layout')}
          />
        ) : null}
        {view === 'layout' ? (
          <ApartmentStage
            ref={stageRef}
            floor={selectedFloor}
            residence={residence}
            pricedUnit={pricedUnit}
            onResidenceChange={(id) => {
              setResidenceId(id);
              setRoomIndex(0);
            }}
            onRoomOpen={(index) => {
              setRoomIndex(index);
              transitionTo('room');
            }}
            onBack={() => transitionTo('building')}
          />
        ) : null}
        {view === 'room' ? (
          <RoomStage
            ref={stageRef}
            floor={selectedFloor}
            residence={residence}
            room={room}
            roomIndex={roomIndex}
            onMove={moveRoom}
            onRoomSelect={setRoomIndex}
            onBack={() => transitionTo('layout')}
          />
        ) : null}
      </div>
    </section>
  );
}

