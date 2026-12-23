import { describe, expect, it } from 'vitest';
import { floorOutline } from './tower-geometry';

const IMAGE = { width: 4688, height: 3125 };

function contains(outline: readonly (readonly [number, number])[], pixel: readonly [number, number]) {
  const x = (pixel[0] / IMAGE.width) * 100;
  const y = (pixel[1] / IMAGE.height) * 100;
  let inside = false;
  outline.forEach(([x1, y1], index) => {
    const [x2, y2] = outline[(index + 1) % outline.length];
    if (y1 > y !== y2 > y && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1) inside = !inside;
  });
  return inside;
}

/** Window centres read off the render, per fin: the highest (floor 11) and the lowest (floor 4). */
const WINDOWS = [
  { x: 1157, top: 1058, bottom: 1749 },
  { x: 1260, top: 990, bottom: 1713 },
  { x: 1373, top: 915, bottom: 1672 },
  { x: 1497, top: 834, bottom: 1628 },
  { x: 1634, top: 743, bottom: 1578 },
];
const FLOORS = [12, 11, 10, 9, 8, 7, 6];

describe('floors on the tower render', () => {
  it.each(FLOORS.filter((floor) => floor < 12))('floor %i holds its own row of windows and no other', (floor) => {
    for (const { x, top, bottom } of WINDOWS) {
      for (let row = 11; row >= 4; row -= 1) {
        const y = top + ((11 - row) * (bottom - top)) / 7;
        // Upper and lower part of the window, so a slab line cannot cut through it.
        for (const offset of [-14, 14]) {
          expect(contains(floorOutline(floor), [x, y + offset]), `row ${row} at x ${x}`).toBe(row === floor);
        }
      }
    }
  });

  it('never covers the sky', () => {
    // Just above the glass roof, and above the roofline beside each fin.
    for (const pixel of [[1071, 890], [1210, 915], [1320, 840], [1440, 760], [1570, 670], [1700, 590]] as const) {
      expect(FLOORS.filter((floor) => contains(floorOutline(floor), pixel))).toEqual([]);
    }
  });

  it('gives every point of the glass corner to one floor', () => {
    for (let y = 950; y < 1600; y += 7) {
      expect(FLOORS.filter((floor) => contains(floorOutline(floor), [1071.5, y]))).toHaveLength(1);
    }
  });
});
