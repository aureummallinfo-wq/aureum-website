'use client';

import { gsap } from 'gsap';
import Link from 'next/link';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { PRICED_UNITS } from '@/features/payment-plans/units';
import { EXPLORER_ARRIVAL, EXPLORER_RESIDENCES, type ExplorerResidence } from '../experience-data';
import { ArrivalStage } from './ArrivalStage';
import { ApartmentStage } from './ApartmentStage';
import { BuildingStage } from './BuildingStage';
import { FloorSelect } from './FloorSelect';
import { RoomStage } from './RoomStage';
import styles from './BuildingExplorer.module.css';

type ExplorerView = 'building' | 'layout' | 'room' | 'arrival';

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
  // The bands are hidden on phones, so fall back to the tower's usual position.
  if (!zoneBox || zoneBox.width === 0 || stageBox.width === 0) return '31% 34%';
  const x = ((zoneBox.left + zoneBox.width / 2 - stageBox.left) / stageBox.width) * 100;
  const y = ((zoneBox.top + zoneBox.height * 0.5 - stageBox.top) / stageBox.height) * 100;
  return `${x.toFixed(1)}% ${y.toFixed(1)}%`;
}

/** Custom three-stage Aureum explorer: tower elevation, residence from above, and the room viewer. */
export function BuildingExplorer() {
  const [view, setView] = useState<ExplorerView>('building');
  const [selectedFloor, setSelectedFloor] = useState(10);
  const [residenceId, setResidenceId] = useState<ExplorerResidence['id']>('studio');
  const [roomIndex, setRoomIndex] = useState(0);
  const [timeOfDay, setTimeOfDay] = useState(0.35);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  /** The arrival point open in the viewer, if any; the arrival stage stays underneath. */
  const [arrivalSpot, setArrivalSpot] = useState<number | null>(null);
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
  // The room viewer opens over the residence, so the stage underneath only changes between these two.
  const stageView = view === 'room' ? 'layout' : view;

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

    const context = gsap.context(() => {
      gsap.fromTo(
        stage,
        { autoAlpha: 0, scale: stageView === 'layout' ? 0.94 : 1.03, y: stageView === 'layout' ? 24 : 0 },
        { autoAlpha: 1, scale: 1, y: 0, duration: 0.9, ease: 'power3.out', clearProps: 'transform' },
      );
    }, stage);
    return () => context.revert();
  }, [reducedMotion, stageView]);

  const moveRoom = useCallback((direction: -1 | 1) => {
    setRoomIndex((current) => (current + direction + residence.rooms.length) % residence.rooms.length);
  }, [residence.rooms.length]);

  const moveArrival = useCallback((direction: -1 | 1) => {
    const count = EXPLORER_ARRIVAL.spots.length;
    setArrivalSpot((current) => ((current ?? 0) + direction + count) % count);
  }, []);

  const transitionTo = useCallback((next: ExplorerView) => {
    if (next === view || transitioning) return;
    setArrivalSpot(null);
    const stage = stageRef.current;
    const nextStage = next === 'room' ? 'layout' : next;
    // Opening or closing the room viewer keeps the residence underneath; the viewer animates itself.
    if (reducedMotion || !stage || nextStage === stageView) {
      setView(next);
      return;
    }

    const movingForward = next !== 'building';
    const diving = stageView === 'building' && next !== 'arrival';
    const transformOrigin = diving ? floorOrigin(stage, selectedFloor) : stageView === 'building' ? '50% 92%' : '50% 50%';

    setTransitioning(true);
    // From the tower the camera flies into the chosen floor (or down to the podium for arrival).
    gsap.to(stage, {
      autoAlpha: 0,
      scale: diving ? 2.4 : movingForward ? 1.34 : 0.94,
      filter: diving ? 'blur(6px) brightness(1.25)' : 'none',
      transformOrigin,
      duration: diving ? 0.85 : 0.68,
      ease: 'power3.inOut',
      clearProps: 'filter',
      onComplete: () => {
        setView(next);
        setTransitioning(false);
      },
    });
  }, [reducedMotion, selectedFloor, stageView, transitioning, view]);

  const goBack = useCallback(() => {
    if (arrivalSpot !== null) setArrivalSpot(null);
    else if (view === 'arrival') transitionTo('building');
    else if (view === 'room') transitionTo('layout');
    else if (view === 'layout') transitionTo('building');
  }, [arrivalSpot, transitionTo, view]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      // Open menus (the floor picker) handle Escape themselves and mark the event as used.
      if (event.defaultPrevented) return;
      if (event.key === 'Escape' && view !== 'building') {
        event.preventDefault();
        goBack();
      }
      if (view === 'room' && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
        event.preventDefault();
        moveRoom(event.key === 'ArrowLeft' ? -1 : 1);
      }
      if (arrivalSpot !== null && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
        event.preventDefault();
        moveArrival(event.key === 'ArrowLeft' ? -1 : 1);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [arrivalSpot, goBack, moveArrival, moveRoom, view]);

  if (!pricedUnit || !room) return null;

  const currentStep = STEP_LABELS.findIndex((item) => item.id === view);
  const subtitle = view === 'building'
    ? 'Ring Road Interchange · Floors 6–12'
    : view === 'arrival'
      ? 'Arrival · Ground level'
      : `Floor ${selectedFloor} · ${residence.title}`;
  const openArrival = arrivalSpot === null ? undefined : EXPLORER_ARRIVAL.spots[arrivalSpot];

  return (
    <section
      className={styles.explorer}
      data-view={view}
      aria-label="Interactive Aureum building and residence explorer"
    >
      <header className={styles.explorerChrome}>
        <div className={styles.explorerBrand}>
          <strong>Aureum Residences</strong>
          <small>{subtitle}</small>
        </div>

        <nav className={styles.stepPills} aria-label="Explorer steps">
          {STEP_LABELS.map((step, index) => (
            <button
              key={step.id}
              type="button"
              aria-current={step.id === view ? 'step' : undefined}
              data-current={step.id === view || undefined}
              data-complete={index < currentStep || undefined}
              onClick={() => transitionTo(step.id)}
            >
              <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              {step.label}
            </button>
          ))}
          <i className={styles.stepDivider} aria-hidden="true" />
          <button
            type="button"
            aria-current={view === 'arrival' ? 'page' : undefined}
            data-current={view === 'arrival' || undefined}
            onClick={() => transitionTo('arrival')}
          >
            Arrival
          </button>
        </nav>

        <Link className={styles.bookPill} href="/book-site-visit">Book a site visit</Link>
      </header>

      <div className={styles.floorSelectSlot}>
        <FloorSelect
          floor={selectedFloor}
          arrival={view === 'arrival'}
          onChange={(floor) => {
            setSelectedFloor(floor);
            if (view === 'arrival') transitionTo('building');
          }}
          onArrival={() => transitionTo('arrival')}
        />
      </div>

      <div className={styles.stageViewport} aria-busy={transitioning}>
        {stageView === 'arrival' ? (
          <ArrivalStage ref={stageRef} inert={openArrival !== undefined} onSpotOpen={setArrivalSpot} />
        ) : stageView === 'building' ? (
          <BuildingStage
            ref={stageRef}
            selectedFloor={selectedFloor}
            onFloorChange={setSelectedFloor}
            onFloorOpen={() => transitionTo('layout')}
          />
        ) : (
          <ApartmentStage
            ref={stageRef}
            floor={selectedFloor}
            residence={residence}
            pricedUnit={pricedUnit}
            timeOfDay={timeOfDay}
            onTimeOfDayChange={setTimeOfDay}
            inert={view === 'room'}
            onResidenceChange={(id) => {
              setResidenceId(id);
              setRoomIndex(0);
            }}
            onRoomOpen={(index) => {
              setRoomIndex(index);
              transitionTo('room');
            }}
          />
        )}
      </div>

      {openArrival && arrivalSpot !== null ? (
        <RoomStage
          context="Arrival · Aureum Mall · "
          room={openArrival}
          roomIndex={arrivalSpot}
          roomCount={EXPLORER_ARRIVAL.spots.length}
          reducedMotion={reducedMotion}
          onMove={moveArrival}
          onClose={() => setArrivalSpot(null)}
        />
      ) : null}

      {view === 'room' ? (
        <RoomStage
          context={`Floor ${selectedFloor} · ${residence.title} · Room `}
          room={room}
          roomIndex={roomIndex}
          roomCount={residence.rooms.length}
          reducedMotion={reducedMotion}
          onMove={moveRoom}
          onClose={() => transitionTo('layout')}
        />
      ) : null}
    </section>
  );
}
