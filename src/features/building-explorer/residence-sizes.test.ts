import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PRICED_UNITS } from '@/features/payment-plans/units';
import { EXPLORER_RESIDENCES } from './experience-data';
import { HOME_PLANS } from './home-plans';
import { ALL_SIZES, homesPerFloor, RESIDENCE_SIZES, unitNumbers } from './residence-sizes';

describe('residence sizes', () => {
  it('has 9 studios, 17 one-beds and 10 two-beds on every floor, with no unit listed twice', () => {
    expect(homesPerFloor('studio')).toBe(9);
    expect(homesPerFloor('one-bedroom')).toBe(17);
    expect(homesPerFloor('two-bedroom', 'two-bedroom-inner')).toBe(10);
    const units = ALL_SIZES.flatMap((size) => size.units);
    expect([...units].sort((a, b) => a - b)).toEqual(Array.from({ length: 36 }, (_, index) => index + 8));
  });

  it('gives a servant room to exactly the five layouts that have one', () => {
    expect(ALL_SIZES.filter((size) => size.servantRoom).map((size) => size.sqFt)).toEqual([1244, 1256, 1259.5, 1316, 1381]);
  });

  it('links each priced size to a price for the same size', () => {
    for (const size of ALL_SIZES.filter((item) => item.priceUnitId)) {
      expect(PRICED_UNITS.find((unit) => unit.id === size.priceUnitId)?.row.sizeSqFt).toBe(size.sqFt);
    }
  });

  it('offers the drawn layout as one of the sizes', () => {
    for (const residence of EXPLORER_RESIDENCES) {
      expect(RESIDENCE_SIZES[residence.id].map((size) => size.sqFt)).toContain(residence.layoutSqFt);
    }
  });

  it('has a floor plan for every size, with a marker for each room', () => {
    for (const residence of EXPLORER_RESIDENCES) {
      for (const size of RESIDENCE_SIZES[residence.id]) {
        const plan = HOME_PLANS[size.sqFt];
        expect(existsSync(`public${plan.image}`)).toBe(true);
        expect(plan.spots).toHaveLength(size.glass ? 0 : residence.rooms.length);
      }
      if (residence.fromAbove) {
        expect(existsSync(`public${residence.fromAbove.image}`)).toBe(true);
        expect(residence.fromAbove.spots).toHaveLength(residence.rooms.length);
      }
    }
  });

  it('never shows the same picture for two homes', () => {
    const images = EXPLORER_RESIDENCES.flatMap((residence) => [residence.cutaway, ...residence.rooms.map((room) => room.image)]);
    expect(new Set(images).size).toBe(images.length);
    for (const image of images) expect(existsSync(`public${image}`)).toBe(true);
  });

  it('shortens runs of unit numbers', () => {
    expect(unitNumbers(10, [25, 26, 27, 33, 34])).toBe('1025–1027, 1033, 1034');
    expect(unitNumbers(6, [8])).toBe('608');
  });
});
