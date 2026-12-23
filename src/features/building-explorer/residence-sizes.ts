import type { ExplorerResidence } from './experience-data';

/**
 * Every apartment size on a residential floor (6 to 12), from the Aureum product data files and the
 * approved residential floor plan. Prices are never stored here: `priceUnitId` points at the shared
 * price list, and sizes the list does not price are quoted by the sales team.
 */
export type ResidenceSize = {
  sqFt: number;
  /** Last two digits of the unit numbers with this size, the same on every residential floor. */
  units: readonly number[];
  /** Matching unit in PRICED_UNITS, where the price list has one. */
  priceUnitId?: string;
  /** Premium full-glass home, sold as a category of its own. */
  glass?: boolean;
  servantRoom?: boolean;
  /** Room sizes, listed as printed. */
  rooms: readonly (readonly [room: string, size: string])[];
};

const STUDIO_ROOMS = [['Main room', '14′ × 12′4″'], ['Kitchenette', '6′9″ × 7′10″'], ['Bath', '7′ × 7′6″']] as const;
const ONE_BED_ROOMS = [['Bedroom', '14′ × 11′6″'], ['Lounge', '14′ × 12′'], ['Bath', '7′ × 8′']] as const;
const ONE_BED_LARGE_ROOMS = [['Bedroom', '14′ × 12′'], ['Lounge + kitchen', '14′ × 17′6″'], ['Bath', '7′ × 8′']] as const;
const SERVANT_ROOM = ['Servant room + bath', '8′ × 8′'] as const;
const TWO_BED_ROOMS = [['Both bedrooms', '14′ × 12′'], ['Kitchen', '7′ × 9′'], SERVANT_ROOM] as const;
const TWO_BED_SIDE_ROOMS = [['Both bedrooms', '12′ × 14′'], ['Kitchen', '7′ × 7′'], SERVANT_ROOM] as const;

export const RESIDENCE_SIZES: Record<ExplorerResidence['id'], readonly ResidenceSize[]> = {
  studio: [
    { sqFt: 421, units: [15, 16, 17, 18, 19, 20, 21, 22], rooms: STUDIO_ROOMS },
    { sqFt: 426, units: [23], priceUnitId: 'apartments-0', rooms: STUDIO_ROOMS },
  ],
  'one-bedroom': [
    { sqFt: 622, units: [9, 10, 11, 12, 13], priceUnitId: 'apartments-2', rooms: ONE_BED_ROOMS },
    { sqFt: 658, units: [25, 26, 27, 28, 29, 30, 33, 34, 36, 37], priceUnitId: 'apartments-1', rooms: ONE_BED_LARGE_ROOMS },
    { sqFt: 668, units: [31], rooms: ONE_BED_LARGE_ROOMS },
    { sqFt: 681.5, units: [8], rooms: ONE_BED_ROOMS },
  ],
  'two-bedroom': [
    { sqFt: 1103, units: [42], priceUnitId: 'apartments-5', rooms: [['Bedroom 1', '14′10″ × 12′'], ['Bedroom 2', '12′ × 12′'], ['Lounge + dining', '19′9″ × 15′']] },
    { sqFt: 1491, units: [39], priceUnitId: 'apartments-7', glass: true, rooms: [['Bedroom 1', '15′ × 14′'], ['Bedroom 2', '13′ × 14′'], ['Lounge', '11′ × 14′4″']] },
    { sqFt: 1727, units: [43], priceUnitId: 'apartments-8', glass: true, rooms: [['Bedroom 1', '17′ × 12′3″'], ['Bedroom 2', '16′9″ × 12′3″'], ['Lounge + dining', '22′9″ × 17′8″']] },
  ],
  'two-bedroom-inner': [
    { sqFt: 1244, units: [14], servantRoom: true, rooms: TWO_BED_ROOMS },
    { sqFt: 1256, units: [40], servantRoom: true, rooms: TWO_BED_SIDE_ROOMS },
    { sqFt: 1259.5, units: [41], servantRoom: true, rooms: TWO_BED_SIDE_ROOMS },
    { sqFt: 1316, units: [35, 38], priceUnitId: 'apartments-6', servantRoom: true, rooms: TWO_BED_ROOMS },
    { sqFt: 1381, units: [24, 32], priceUnitId: 'apartments-4', servantRoom: true, rooms: TWO_BED_ROOMS },
  ],
};

export const ALL_SIZES: readonly ResidenceSize[] = Object.values(RESIDENCE_SIZES).flat();

/** Homes of one kind on every residential floor. */
export function homesPerFloor(...ids: ExplorerResidence['id'][]) {
  return ids.flatMap((id) => RESIDENCE_SIZES[id]).reduce((sum, size) => sum + size.units.length, 0);
}

/** Unit numbers on a floor, with runs shortened: "1025–1030, 1033". */
export function unitNumbers(floor: number, units: readonly number[]) {
  const runs: number[][] = [];
  for (const unit of units) {
    const run = runs.at(-1);
    if (run && run[run.length - 1] === unit - 1) run.push(unit);
    else runs.push([unit]);
  }
  const name = (unit: number) => `${floor}${String(unit).padStart(2, '0')}`;
  return runs
    .map((run) => (run.length > 2 ? `${name(run[0])}–${name(run[run.length - 1])}` : run.map(name).join(', ')))
    .join(', ');
}
