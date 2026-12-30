/**
 * Where each storey sits on the tower render (`aureum-exterior-evening-v2.jpg`).
 *
 * The residential wing is a zigzag: a glass corner, then six white fins with a recessed, windowed
 * wall and balcony between them. A storey is therefore not one straight band. Its slab line climbs
 * across every surface that faces the road and drops across every surface that faces away.
 *
 * All positions below are pixels measured on the full-size render. Each slab line is drawn from
 * those measurements towards the render's two vanishing points, so swapping the image means
 * re-measuring this block and nothing else.
 */
const IMAGE = { width: 4688, height: 3125 } as const;

/** Eye level, and where the road-facing (left) and away-facing (right) lines meet it. */
const HORIZON_Y = 2572.5;
const ROAD_VANISHING_X = -1138;
const AWAY_VANISHING_X = 8540;

/** The glass corner column, which has nine storeys: floors 4 to 12. */
const GLASS = { left: 990, corner: 1071, right: 1116, topSlabY: 924.5, storey: 98.5 } as const;
const TOP_FLOOR = 12;

/**
 * The fins, left to right. `left` to `ridge` is the white front, `ridge` to `recess` the wall with
 * the windows, `recess` to the next fin the balcony. `window` is the centre of the highest window,
 * which belongs to floor 11: floor 12 exists only in the glass corner and the wall set back behind it.
 */
const FINS = [
  { left: 1116, ridge: 1142, recess: 1176, window: { x: 1157, y: 1058 } },
  { left: 1188, ridge: 1242, recess: 1281, window: { x: 1260, y: 990 } },
  { left: 1295, ridge: 1355, recess: 1394, window: { x: 1373, y: 915 } },
  { left: 1413, ridge: 1479, recess: 1518, window: { x: 1497, y: 834 } },
  { left: 1542, ridge: 1616, recess: 1656, window: { x: 1634, y: 743 } },
] as const;
/** The front of the "Aureum Residencies" wall, the last surface of the wing. */
const LAST_FIN = { left: 1686, ridge: 1734 } as const;
/** Storey height in the window walls, per pixel of distance from the road vanishing point. */
const WINDOW_STOREY = 98.7 / (1157 - ROAD_VANISHING_X);
/** How far down its storey the centre of a window sits. */
const WINDOW_DROP = 0.41;

type Point = readonly [x: number, y: number];

/** Continue a slab line from a known point to another x, towards one of the vanishing points. */
function follow([fromX, fromY]: Point, vanishingX: number, x: number): Point {
  return [x, fromY + ((HORIZON_Y - fromY) * (x - fromX)) / (vanishingX - fromX)];
}
const alongRoad = (from: Point, x: number) => follow(from, ROAD_VANISHING_X, x);
const alongAway = (from: Point, x: number) => follow(from, AWAY_VANISHING_X, x);

/** The slab above a floor across the glass corner. */
function glassSlab(floor: number): Point[] {
  const corner: Point = [GLASS.corner, GLASS.topSlabY + (TOP_FLOOR - floor) * GLASS.storey];
  return [alongRoad(corner, GLASS.left), corner, alongAway(corner, GLASS.right)];
}

/** The slab above a floor across the fins, for floor 11 and below. */
function finSlab(floor: number): Point[] {
  const points: Point[] = [];
  let ridge: Point = [0, 0];
  FINS.forEach((fin, index) => {
    const storey = WINDOW_STOREY * (fin.window.x - ROAD_VANISHING_X);
    const atWindow: Point = [fin.window.x, fin.window.y + (TOP_FLOOR - 1 - floor - WINDOW_DROP) * storey];
    ridge = alongAway(atWindow, fin.ridge);
    const recess = alongAway(atWindow, fin.recess);
    const next = FINS[index + 1] ?? LAST_FIN;
    points.push(alongRoad(ridge, fin.left), ridge, recess, alongRoad(recess, next.left));
  });
  // Every fin front lies in one plane, so the last one continues the line of the fin before it.
  points.push(alongRoad(ridge, LAST_FIN.left), alongRoad(ridge, LAST_FIN.ridge));
  return points;
}

const slab = (floor: number) => [...glassSlab(floor), ...finSlab(floor)];

/** Floor 12: the glass corner plus the set-back wall, down to the roof edge of the fins in front of it. */
function topFloorOutline(): Point[] {
  const top = glassSlab(TOP_FLOOR);
  const floorLine = glassSlab(TOP_FLOOR - 1);
  return [
    ...top,
    alongAway(top[1], 1199),
    // Roof edge of the second fin, the first balcony canopy, then the roof edge of the first fin.
    [1188, 956], [1188, 988], [1176, 998], [1142, 991], [1116, 1007],
    ...floorLine.reverse(),
  ];
}

const toPercent = ([x, y]: Point): Point => [(x / IMAGE.width) * 100, (y / IMAGE.height) * 100];

export type Outline = readonly Point[];

/** Outline of one floor on the render, as [x, y] percentages of the image. */
export function floorOutline(floor: number): Outline {
  const outline = floor === TOP_FLOOR ? topFloorOutline() : [...slab(floor), ...slab(floor - 1).reverse()];
  return outline.map(toPercent);
}

/** The middle of a floor's right-hand end, where the line to the floor card starts, in percentages. */
export function floorAnchor(floor: number): Point {
  if (floor === TOP_FLOOR) return toPercent([1188, 972]);
  const [top] = finSlab(floor).slice(-1);
  const [bottom] = finSlab(floor - 1).slice(-1);
  return toPercent([top[0], (top[1] + bottom[1]) / 2]);
}

/** Right-hand end of the residential wing, in % of the image width. */
export const WING_RIGHT = (LAST_FIN.ridge / IMAGE.width) * 100;

/** The other parts of the building, traced along their visible edges on the same render. */
const ZONE_OUTLINES = {
  /** Floors 6 to 12: the roofline of the whole tower, down to the slab under floor 6. */
  offices: [
    [990, 959], [1071, 899], [1220, 933], [1242, 919], [1278, 927], [1295, 918],
    [1295, 883], [1355, 841], [1391, 851], [1412, 837], [1412, 801], [1478, 755], [1516, 765], [1541, 749],
    [1541, 711], [1615, 661], [1655, 671], [1685, 653], [1685, 610], [1733, 578], [2356, 744],
    alongAway(finSlab(5).slice(-1)[0], 2356),
    ...slab(5).reverse(),
  ],
  mall: [
    [948, 1965], [1650, 1728], [1960, 1621], [2003, 1607], [2723, 1477], [2720, 1598], [2820, 1570], [2875, 1582],
    [3620, 1893], [3620, 2405], [3582, 2408], [3582, 2606], [955, 2606], [955, 2452], [948, 2452],
  ],
  arrival: [[2003, 1607], [2723, 1477], [2712, 1700], [2667, 2618], [2120, 2618], [2015, 1650]],
  hotel: [
    [2372, 775], [2402, 735], [2500, 768], [2733, 690], [3448, 950], [3448, 1605], [3130, 1665], [3030, 1645],
    [2875, 1582], [2820, 1570], [2720, 1598], [2723, 1477], [2370, 1541],
  ],
} satisfies Record<string, Point[]>;

export const zoneOutline = (zone: keyof typeof ZONE_OUTLINES): Outline => ZONE_OUTLINES[zone].map(toPercent);
