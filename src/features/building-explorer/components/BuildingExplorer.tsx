'use client';

import { gsap } from 'gsap';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { PRICED_UNITS } from '@/features/payment-plans/units';
import { EXPLORER_RESIDENCES, EXPLORER_ZONES, type ExplorerCategory, type ExplorerResidence } from '../experience-data';
import { RESIDENCE_SIZES } from '../residence-sizes';
import { ApartmentStage } from './ApartmentStage';
import { BuildingStage } from './BuildingStage';
import { ExplorerIntro } from './ExplorerIntro';
import { FloorSelect } from './FloorSelect';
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
  // Chosen size within the residence type; falls back to the size drawn in the cutaway.
  const [sizeSqFt, setSizeSqFt] = useState<number | null>(null);
  const [roomIndex, setRoomIndex] = useState(0);
  const [timeOfDay, setTimeOfDay] = useState(0.35);
  const [category, setCategory] = useState<ExplorerCategory>('residences');
  // Index of the open picture in the selected building part's gallery, or null when the viewer is closed.
  const [sceneIndex, setSceneIndex] = useState<number | null>(null);
  const zone = EXPLORER_ZONES.find((item) => item.id === category);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  const residence = useMemo(
    () => EXPLORER_RESIDENCES.find((item) => item.id === residenceId) ?? EXPLORER_RESIDENCES[0],
    [residenceId],
  );
  const sizes = RESIDENCE_SIZES[residence.id];
  const size = sizes.find((item) => item.sqFt === sizeSqFt)
    ?? sizes.find((item) => item.sqFt === residence.layoutSqFt)
    ?? sizes[0];
  const pricedUnit = PRICED_UNITS.find((item) => item.id === size.priceUnitId);
  const room = residence.rooms[roomIndex] ?? residence.rooms[0];
  // Printed room sizes belong to the drawn layout, so the viewer drops them for the other sizes.
  const viewerRooms = size.sqFt === residence.layoutSqFt
    ? residence.rooms
    : residence.rooms.map((item) => ({ ...item, size: undefined }));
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

  const transitionTo = useCallback((next: ExplorerView) => {
    if (next === view || transitioning) return;
    if (next !== 'building') setCategory('residences');
    setSceneIndex(null);
    const stage = stageRef.current;
    const nextStage = next === 'room' ? 'layout' : next;
    // Opening or closing the room viewer keeps the residence underneath; the viewer animates itself.
    if (reducedMotion || !stage || nextStage === stageView) {
      setView(next);
      return;
    }

    const movingForward = next !== 'building';
    const transformOrigin = stageView === 'building' ? floorOrigin(stage, selectedFloor) : '50% 50%';

    setTransitioning(true);
    gsap.to(stage, {
      autoAlpha: 0,
      scale: movingForward ? 1.34 : 0.94,
      transformOrigin,
      duration: 0.68,
      ease: 'power3.inOut',
      onComplete: () => {
        setView(next);
        setTransitioning(false);
      },
    });
  }, [reducedMotion, selectedFloor, stageView, transitioning, view]);

  const goBack = useCallback(() => {
    if (view === 'room') transitionTo('layout');
    else if (view === 'layout') transitionTo('building');
  }, [transitionTo, view]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      // Open menus (the floor picker) handle Escape themselves and mark the event as used.
      if (event.defaultPrevented) return;
      if (sceneIndex !== null && zone) {
        if (event.key === 'Escape') {
          event.preventDefault();
          setSceneIndex(null);
        }
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          const step = event.key === 'ArrowLeft' ? -1 : 1;
          setSceneIndex((current) => ((current ?? 0) + step + zone.gallery.length) % zone.gallery.length);
        }
        return;
      }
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
  }, [goBack, moveRoom, sceneIndex, view, zone]);

  if (!room) return null;

  // Signature Glass homes have no room pictures yet.
  const steps = size.glass ? STEP_LABELS.filter((step) => step.id !== 'room') : STEP_LABELS;
  const currentStep = STEP_LABELS.findIndex((item) => item.id === view);
  const subtitle = view === 'building'
    ? 'Ring Road Interchange · Floors 6–12'
    : `Floor ${selectedFloor} · ${residence.title}`;

  return (
    <section
      className={styles.explorer}
      data-view={view}
      data-category={category}
      aria-label="Interactive Aureum building and residence explorer"
    >
      <header className={styles.explorerChrome}>
        <div className={styles.explorerBrand}>
          <Image className={styles.explorerLogo} src="/assets/aureum/logo-2.png" alt="" width={128} height={128} />
          <div>
            <strong>Aureum Mall &amp; Residences</strong>
            <small>{subtitle}</small>
          </div>
        </div>

        <nav className={styles.stepPills} aria-label="Explorer steps">
          {steps.map((step, index) => (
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
        </nav>

        <Link className={styles.bookPill} href="/book-site-visit">Book a site visit</Link>
      </header>

      <div className={styles.floorSelectSlot}>
        <FloorSelect
          floor={selectedFloor}
          onChange={setSelectedFloor}
        />
      </div>

      <div className={styles.stageViewport} aria-busy={transitioning}>
        {stageView === 'building' ? (
          <BuildingStage
            ref={stageRef}
            category={category}
            onCategoryChange={(next) => {
              setCategory(next);
              setSceneIndex(null);
            }}
            onSceneOpen={setSceneIndex}
            inert={sceneIndex !== null}
            selectedFloor={selectedFloor}
            timeOfDay={timeOfDay}
            onTimeOfDayChange={setTimeOfDay}
            onFloorChange={setSelectedFloor}
            onFloorOpen={() => transitionTo('layout')}
          />
        ) : (
          <ApartmentStage
            ref={stageRef}
            floor={selectedFloor}
            residence={residence}
            size={size}
            onSizeChange={setSizeSqFt}
            pricedUnit={pricedUnit}
            timeOfDay={timeOfDay}
            onTimeOfDayChange={setTimeOfDay}
            inert={view === 'room'}
            onResidenceChange={(id) => {
              setResidenceId(id);
              setSizeSqFt(null);
              setRoomIndex(0);
            }}
            onRoomOpen={(index) => {
              setRoomIndex(index);
              transitionTo('room');
            }}
          />
        )}
      </div>

      {view === 'building' && zone && sceneIndex !== null ? (
        <RoomStage
          kicker={zone.title}
          scenes={zone.gallery}
          index={sceneIndex}
          reducedMotion={reducedMotion}
          onMove={(direction) => setSceneIndex((current) => ((current ?? 0) + direction + zone.gallery.length) % zone.gallery.length)}
          onClose={() => setSceneIndex(null)}
        />
      ) : null}

      {view === 'room' ? (
        <RoomStage
          kicker={`Floor ${selectedFloor} · ${residence.title} · Room`}
          scenes={viewerRooms}
          index={roomIndex}
          reducedMotion={reducedMotion}
          onMove={moveRoom}
          onClose={() => transitionTo('layout')}
        />
      ) : null}

      <ExplorerIntro reducedMotion={reducedMotion} />
    </section>
  );
}
