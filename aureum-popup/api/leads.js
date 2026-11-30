'use strict';

/**
 * Portable Node/Express/serverless lead endpoint for the Aureum popup.
 * In the Aureum Next.js website, src/app/api/leads/route.ts is the production endpoint.
 */

const { randomUUID } = require('node:crypto');

const ONE_HOUR_MS = 60 * 60 * 1000;
const MIN_FILL_MS = 1200;
const recentPhones = new Map();

const CITIES = new Set(['Lahore', 'Islamabad', 'Karachi', 'Faisalabad', 'Other']);
const INTERESTS = new Set(['Residential Unit', 'Commercial Shop', 'Investment (1 CR+)', 'Office Space', 'Food Court Space']);
const BUDGETS = new Set(['50 Lac - 1 Crore', '1 - 2 Crore', '2 - 5 Crore', '5 Crore+']);

function text(value, maxLength) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

function normalizePakistaniPhone(value) {
  let phone = text(value, 30).replace(/[\s\-().]/g, '');
  if (phone.startsWith('0092')) phone = `+${phone.slice(2)}`;
  if (phone.startsWith('92')) phone = `+${phone}`;
  if (phone.startsWith('03')) phone = `+92${phone.slice(1)}`;
  if (phone.startsWith('3')) phone = `+92${phone}`;
  return phone;
}

function validateLead(input) {
  const data = {
    name: text(input.name, 120),
    phone: normalizePakistaniPhone(input.phone),
    email: text(input.email, 160),
    city: text(input.city, 60),
    interest: text(input.interest, 80),
    budget: text(input.budget, 80),
    message: text(input.message, 301),
    source: text(input.source, 500),
    timestamp: text(input.timestamp, 50),
    utm_source: text(input.utm_source, 160),
    utm_medium: text(input.utm_medium, 160),
    utm_campaign: text(input.utm_campaign, 160),
    utm_content: text(input.utm_content, 160),
    utm_term: text(input.utm_term, 160),
    gclid: text(input.gclid, 200),
    fbclid: text(input.fbclid, 300),
    company: text(input.company, 200),
    startedAt: Number(input.startedAt || 0),
  };
  const fieldErrors = {};

  if (data.name.length < 2) fieldErrors.name = 'Please enter at least 2 characters.';
  if (!/^\+923\d{9}$/.test(data.phone)) fieldErrors.phone = 'Enter a valid Pakistani mobile number (+92 or 03XX).';
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) fieldErrors.email = 'Please enter a valid email address.';
  if (!CITIES.has(data.city)) fieldErrors.city = 'Please select a valid city.';
  if (!INTERESTS.has(data.interest)) fieldErrors.interest = 'Please select a valid interest.';
  if (data.budget && !BUDGETS.has(data.budget)) fieldErrors.budget = 'Please select a valid budget range.';
  if (data.message.length > 300) fieldErrors.message = 'Please keep your message within 300 characters.';

  return { data, fieldErrors, valid: Object.keys(fieldErrors).length === 0 };
}

function pruneDuplicates(now) {
  for (const [phone, submittedAt] of recentPhones) {
    if (now - submittedAt >= ONE_HOUR_MS) recentPhones.delete(phone);
  }
}

function reservePhone(phone, now) {
  pruneDuplicates(now);
  if (recentPhones.has(phone)) return false;
  recentPhones.set(phone, now);
  return true;
}

function releasePhone(phone) {
  recentPhones.delete(phone);
}

function allowedOrigin(req) {
  const origin = req.headers && req.headers.origin;
  if (!origin) return '';
  const host = req.headers['x-forwarded-host'] || req.headers.host || '';
  const protocol = req.headers['x-forwarded-proto'] || req.protocol || (req.socket && req.socket.encrypted ? 'https' : 'http');
  const ownOrigin = host ? `${protocol}://${host}` : '';
  const configured = String(process.env.LEAD_ALLOWED_ORIGINS || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  return origin === ownOrigin || configured.includes(origin) ? origin : null;
}

function setCors(req, res) {
  const origin = allowedOrigin(req);
  if (origin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Cache-Control', 'private, no-store, max-age=0');
  return origin;
}

function sendJson(res, status, payload) {
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    return res.status(status).json(payload);
  }
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body);
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 64 * 1024) throw new Error('payload_too_large');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
}

async function deliver(record) {
  const webhookUrl = process.env.LEAD_WEBHOOK_URL;
  if (!webhookUrl) {
    if (process.env.NODE_ENV !== 'production') {
      console.info('[aureum-popup] Development lead:', record);
      return true;
    }
    return false;
  }

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...record, secret: process.env.LEAD_WEBHOOK_SECRET || '' }),
      redirect: 'follow',
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) return false;
    const responseText = await response.text();
    return !/"ok"\s*:\s*false/.test(responseText);
  } catch (error) {
    console.error('[aureum-popup] Webhook delivery failed:', error);
    return false;
  }
}

async function leadsHandler(req, res) {
  const origin = setCors(req, res);
  if (req.headers && req.headers.origin && origin === null) {
    return sendJson(res, 403, { success: false, message: 'Origin is not allowed.' });
  }
  if (req.method === 'OPTIONS') return sendJson(res, 204, {});
  if (req.method !== 'POST') return sendJson(res, 405, { success: false, message: 'Method not allowed.' });

  let input;
  try {
    input = await readBody(req);
  } catch (error) {
    return sendJson(res, 400, { success: false, message: 'Invalid JSON request.' });
  }

  const parsed = validateLead(input || {});
  if (!parsed.valid) {
    return sendJson(res, 400, {
      success: false,
      message: 'Please check the highlighted fields.',
      fieldErrors: parsed.fieldErrors,
    });
  }

  const now = Date.now();
  const leadId = randomUUID();
  const isBot = parsed.data.company || (parsed.data.startedAt > 0 && now - parsed.data.startedAt < MIN_FILL_MS);
  if (isBot) return sendJson(res, 201, { success: true, leadId });

  if (!reservePhone(parsed.data.phone, now)) {
    return sendJson(res, 409, {
      success: false,
      code: 'duplicate_phone',
      message: 'We already received a request for this phone number within the last hour.',
    });
  }

  const source = parsed.data.source || (req.headers && req.headers.referer) || '';
  const record = {
    leadId,
    submittedAt: new Date(now).toISOString(),
    clientTimestamp: parsed.data.timestamp,
    fullName: parsed.data.name,
    name: parsed.data.name,
    phone: parsed.data.phone,
    email: parsed.data.email,
    city: parsed.data.city,
    propertyInterest: parsed.data.interest,
    interest: parsed.data.interest,
    budget: parsed.data.budget,
    intent: 'Free consultation',
    message: parsed.data.message,
    source,
    pageUrl: source,
    landingPage: source,
    referrer: (req.headers && req.headers.referer) || '',
    utmSource: parsed.data.utm_source,
    utmMedium: parsed.data.utm_medium,
    utmCampaign: parsed.data.utm_campaign,
    utmContent: parsed.data.utm_content,
    utmTerm: parsed.data.utm_term,
    gclid: parsed.data.gclid,
    fbclid: parsed.data.fbclid,
    userAgent: text(req.headers && req.headers['user-agent'], 300),
  };

  if (!(await deliver(record))) {
    releasePhone(parsed.data.phone);
    return sendJson(res, 503, {
      success: false,
      message: 'We could not send your request just now. Please try again or contact our sales team.',
    });
  }

  return sendJson(res, 201, { success: true, leadId });
}

module.exports = leadsHandler;
module.exports.normalizePakistaniPhone = normalizePakistaniPhone;
module.exports.validateLead = validateLead;
