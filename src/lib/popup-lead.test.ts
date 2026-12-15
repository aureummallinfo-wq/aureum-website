import { beforeEach, describe, expect, it } from 'vitest';
import {
  POPUP_LEAD_DUPLICATE_MS,
  PopupLeadSchema,
  normalizePakistaniPhone,
  releasePopupLeadPhone,
  reservePopupLeadPhone,
  resetPopupLeadReservationsForTests,
} from './popup-lead';

const validLead = {
  name: 'Aureum Buyer',
  phone: '0300 1234567',
  email: '',
  city: 'Lahore',
  interest: 'Residential Unit',
  budget: '1 - 2 Crore',
  message: 'Please share the current payment plan.',
  source: 'https://aureummall.info/apartments',
  timestamp: '2026-11-30T10:00:00.000Z',
};

describe('Aureum popup lead validation', () => {
  it.each([
    ['0300 1234567', '+923001234567'],
    ['+92 300 1234567', '+923001234567'],
    ['923001234567', '+923001234567'],
    ['0092-300-1234567', '+923001234567'],
    ['3001234567', '+923001234567'],
  ])('normalizes %s', (input, expected) => {
    expect(normalizePakistaniPhone(input)).toBe(expected);
  });

  it('accepts a complete popup submission and returns a canonical phone', () => {
    const parsed = PopupLeadSchema.parse(validLead);
    expect(parsed.phone).toBe('+923001234567');
    expect(parsed.city).toBe('Lahore');
    expect(parsed.interest).toBe('Residential Unit');
  });

  it('rejects a non-Pakistani or incomplete mobile number', () => {
    expect(PopupLeadSchema.safeParse({ ...validLead, phone: '+971501234567' }).success).toBe(false);
    expect(PopupLeadSchema.safeParse({ ...validLead, phone: '0300123' }).success).toBe(false);
  });

  it('rejects invalid required selections and messages over 300 characters', () => {
    expect(PopupLeadSchema.safeParse({ ...validLead, city: 'Rawalpindi' }).success).toBe(false);
    expect(PopupLeadSchema.safeParse({ ...validLead, interest: '' }).success).toBe(false);
    expect(PopupLeadSchema.safeParse({ ...validLead, message: 'x'.repeat(301) }).success).toBe(false);
  });
});

describe('Aureum popup duplicate reservation', () => {
  beforeEach(() => resetPopupLeadReservationsForTests());

  it('blocks the same phone for one hour, then allows it again', () => {
    const now = 10_000;
    expect(reservePopupLeadPhone('+923001234567', now)).toBe(true);
    expect(reservePopupLeadPhone('+923001234567', now + 1000)).toBe(false);
    expect(reservePopupLeadPhone('+923001234567', now + POPUP_LEAD_DUPLICATE_MS)).toBe(true);
  });

  it('releases a reservation when downstream delivery fails', () => {
    expect(reservePopupLeadPhone('+923001234567', 10_000)).toBe(true);
    releasePopupLeadPhone('+923001234567');
    expect(reservePopupLeadPhone('+923001234567', 10_001)).toBe(true);
  });
});
