import { beforeEach, describe, expect, it, vi } from 'vitest';
import { resetPopupLeadReservationsForTests } from '@/lib/popup-lead';
import { POST } from './route';

const { deliverLead } = vi.hoisted(() => ({
  deliverLead: vi.fn().mockResolvedValue({ ok: true }),
}));

vi.mock('@/lib/lead-delivery', () => ({
  deliverLead,
}));

function request(payload: Record<string, unknown>, origin = 'https://aureummall.info') {
  return new Request('https://aureummall.info/api/leads', {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin },
    body: JSON.stringify({
      name: 'Aureum Buyer',
      phone: '0300 1234567',
      email: '',
      city: 'Lahore',
      interest: 'Residential Unit',
      budget: '1 - 2 Crore',
      message: 'Please call me.',
      source: 'https://aureummall.info/apartments?utm_source=meta',
      timestamp: '2026-11-30T10:00:00.000Z',
      startedAt: Date.now() - 5000,
      ...payload,
    }),
  });
}

describe('POST /api/leads', () => {
  beforeEach(() => {
    deliverLead.mockClear();
    resetPopupLeadReservationsForTests();
  });

  it('validates, normalizes and delivers a popup lead', async () => {
    const response = await POST(request({}));
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.success).toBe(true);
    expect(body.leadId).toEqual(expect.any(String));
    expect(deliverLead).toHaveBeenCalledWith(expect.objectContaining({
      phone: '+923001234567',
      city: 'Lahore',
      budget: '1 - 2 Crore',
      propertyInterest: 'Residential Unit',
      utmSource: '',
    }));
  });

  it('returns 409 when the lead sheet reports a duplicate from before a restart', async () => {
    deliverLead.mockResolvedValueOnce({ ok: false, reason: 'duplicate' });
    const response = await POST(request({}));
    const body = await response.json();

    expect(response.status).toBe(409);
    expect(body.code).toBe('duplicate_phone');
    expect(deliverLead).toHaveBeenCalledWith(expect.objectContaining({ dedupeWindowSeconds: 3600 }));
  });

  it('blocks a duplicate phone for one hour', async () => {
    expect((await POST(request({}))).status).toBe(201);
    const duplicate = await POST(request({}));
    const body = await duplicate.json();

    expect(duplicate.status).toBe(409);
    expect(body.code).toBe('duplicate_phone');
    expect(deliverLead).toHaveBeenCalledTimes(1);
  });

  it('returns inline field errors for invalid data', async () => {
    const response = await POST(request({ phone: '12345', city: '' }));
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.fieldErrors.phone).toBeTruthy();
    expect(body.fieldErrors.city).toBeTruthy();
    expect(deliverLead).not.toHaveBeenCalled();
  });

  it('rejects an unapproved cross-origin request', async () => {
    const response = await POST(request({}, 'https://untrusted.example'));
    expect(response.status).toBe(403);
    expect(deliverLead).not.toHaveBeenCalled();
  });

  it('accepts the browser-facing origin behind a reverse proxy', async () => {
    const proxiedRequest = new Request('http://127.0.0.1:3000/api/leads', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        host: '127.0.0.1:3000',
        origin: 'https://aureummall.info',
        'x-forwarded-host': 'aureummall.info',
        'x-forwarded-proto': 'https',
      },
      body: JSON.stringify({ name: 'A', phone: '123', city: '', interest: '' }),
    });
    const response = await POST(proxiedRequest);

    expect(response.status).toBe(400);
    expect(response.headers.get('access-control-allow-origin')).toBe('https://aureummall.info');
  });
});
