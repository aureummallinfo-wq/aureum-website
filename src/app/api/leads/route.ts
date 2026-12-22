import { randomUUID } from 'node:crypto';
import { deliverLead, type LeadRecord } from '@/lib/lead-delivery';
import {
  POPUP_LEAD_DUPLICATE_MS,
  PopupLeadSchema,
  releasePopupLeadPhone,
  reservePopupLeadPhone,
} from '@/lib/popup-lead';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MIN_FILL_MS = 1200;

type ApiBody = {
  success: boolean;
  leadId?: string;
  code?: string;
  message?: string;
  fieldErrors?: Record<string, string>;
};

function allowedOrigin(request: Request) {
  const origin = request.headers.get('origin');
  if (!origin) return '';
  const requestUrl = new URL(request.url);
  const forwardedProtocol = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim();
  const protocol = forwardedProtocol || requestUrl.protocol.replace(':', '');
  const forwardedHost = request.headers.get('x-forwarded-host')?.split(',')[0]?.trim();
  const browserFacingHost = forwardedHost || request.headers.get('host');
  const ownOrigins = new Set([requestUrl.origin]);
  if (browserFacingHost) ownOrigins.add(`${protocol}://${browserFacingHost}`);
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    try {
      ownOrigins.add(new URL(process.env.NEXT_PUBLIC_SITE_URL).origin);
    } catch {
      // A malformed optional site URL must not make the lead endpoint unavailable.
    }
  }
  const configured = (process.env.LEAD_ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  return ownOrigins.has(origin) || configured.includes(origin) ? origin : null;
}

function responseHeaders(origin: string | null) {
  const headers = new Headers({
    'Cache-Control': 'private, no-store, max-age=0, must-revalidate',
    'Access-Control-Allow-Headers': 'Content-Type, Accept',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  });
  if (origin) headers.set('Access-Control-Allow-Origin', origin);
  return headers;
}

function json(status: number, body: ApiBody, origin: string | null) {
  return Response.json(body, { status, headers: responseHeaders(origin) });
}

export function OPTIONS(request: Request) {
  const origin = allowedOrigin(request);
  if (request.headers.get('origin') && origin === null) {
    return json(403, { success: false, message: 'Origin is not allowed.' }, null);
  }
  return new Response(null, { status: 204, headers: responseHeaders(origin) });
}

export async function POST(request: Request) {
  const origin = allowedOrigin(request);
  if (request.headers.get('origin') && origin === null) {
    return json(403, { success: false, message: 'Origin is not allowed.' }, null);
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return json(400, { success: false, message: 'Invalid JSON request.' }, origin);
  }

  const parsed = PopupLeadSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? 'form');
      if (!fieldErrors[field]) fieldErrors[field] = issue.message;
    }
    return json(400, {
      success: false,
      message: 'Please check the highlighted fields.',
      fieldErrors,
    }, origin);
  }

  const lead = parsed.data;
  const now = Date.now();
  const leadId = randomUUID();
  const tooFast = typeof lead.startedAt === 'number' && lead.startedAt > 0 && now - lead.startedAt < MIN_FILL_MS;

  // Honeypot/timing failures receive a normal answer so automated submitters do not retry.
  if (lead.company || tooFast) {
    return json(201, { success: true, leadId }, origin);
  }

  if (!reservePopupLeadPhone(lead.phone, now)) {
    return json(409, {
      success: false,
      code: 'duplicate_phone',
      message: 'We already received a request for this phone number within the last hour.',
    }, origin);
  }

  const source = lead.source || request.headers.get('referer') || '';
  const record: LeadRecord = {
    leadId,
    submittedAt: new Date(now).toISOString(),
    clientTimestamp: lead.timestamp,
    fullName: lead.name,
    phone: lead.phone,
    email: lead.email,
    city: lead.city,
    propertyInterest: lead.interest,
    budget: lead.budget,
    intent: 'Free consultation',
    message: lead.message,
    source,
    pageUrl: source,
    landingPage: source,
    referrer: request.headers.get('referer') ?? '',
    utmSource: lead.utm_source,
    utmMedium: lead.utm_medium,
    utmCampaign: lead.utm_campaign,
    utmContent: lead.utm_content,
    utmTerm: lead.utm_term,
    gclid: lead.gclid,
    fbclid: lead.fbclid,
    ip: (request.headers.get('x-forwarded-for') ?? '').split(',')[0]?.trim() || request.headers.get('x-real-ip') || '',
    userAgent: (request.headers.get('user-agent') ?? '').slice(0, 300),
    dedupeWindowSeconds: POPUP_LEAD_DUPLICATE_MS / 1000,
  };

  const result = await deliverLead(record);
  if (!result.ok && result.reason === 'duplicate') {
    // The sheet already has this number from the last hour (for example, from before a restart).
    return json(409, {
      success: false,
      code: 'duplicate_phone',
      message: 'We already received a request for this phone number within the last hour.',
    }, origin);
  }
  if (!result.ok) {
    releasePopupLeadPhone(lead.phone);
    return json(503, {
      success: false,
      message: 'We could not send your request just now. Please try again or contact our sales team.',
    }, origin);
  }

  return json(201, { success: true, leadId }, origin);
}
