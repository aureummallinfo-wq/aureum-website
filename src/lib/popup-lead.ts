import { z } from 'zod';

export const POPUP_CITIES = ['Lahore', 'Islamabad', 'Karachi', 'Faisalabad', 'Other'] as const;
export const POPUP_INTERESTS = [
  'Residential Unit',
  'Commercial Shop',
  'Investment (1 CR+)',
  'Office Space',
  'Food Court Space',
] as const;
export const POPUP_BUDGETS = [
  '50 Lac - 1 Crore',
  '1 - 2 Crore',
  '2 - 5 Crore',
  '5 Crore+',
] as const;

const optionalText = (max: number) => z.string().trim().max(max).optional().transform((value) => value || '');

/** Normalizes accepted Pakistani mobile formats to +923XXXXXXXXX. */
export function normalizePakistaniPhone(value: string) {
  let phone = value.trim().replace(/[\s\-().]/g, '');
  if (phone.startsWith('0092')) phone = `+${phone.slice(2)}`;
  if (phone.startsWith('92')) phone = `+${phone}`;
  if (phone.startsWith('03')) phone = `+92${phone.slice(1)}`;
  if (phone.startsWith('3')) phone = `+92${phone}`;
  return phone;
}

export const PopupLeadSchema = z.object({
  name: z.string().trim().min(2, 'Please enter at least 2 characters.').max(120),
  phone: z
    .string()
    .trim()
    .max(30)
    .transform(normalizePakistaniPhone)
    .refine((value) => /^\+923\d{9}$/.test(value), 'Enter a valid Pakistani mobile number (+92 or 03XX).'),
  email: z
    .string()
    .trim()
    .max(160)
    .optional()
    .refine((value) => !value || z.email().safeParse(value).success, 'Please enter a valid email address.')
    .transform((value) => value || ''),
  city: z.enum(POPUP_CITIES, { message: 'Please select a valid city.' }),
  interest: z.enum(POPUP_INTERESTS, { message: 'Please select a valid interest.' }),
  budget: z.union([z.enum(POPUP_BUDGETS), z.literal('')]).optional().transform((value) => value || ''),
  message: optionalText(300),
  source: optionalText(500),
  timestamp: z
    .string()
    .trim()
    .max(50)
    .optional()
    .refine((value) => !value || Number.isFinite(Date.parse(value)), 'Timestamp must be an ISO date.')
    .transform((value) => value || ''),
  utm_source: optionalText(160),
  utm_medium: optionalText(160),
  utm_campaign: optionalText(160),
  utm_content: optionalText(160),
  utm_term: optionalText(160),
  gclid: optionalText(200),
  fbclid: optionalText(300),
  company: optionalText(200),
  startedAt: z.coerce.number().nonnegative().optional(),
});

export type PopupLeadInput = z.infer<typeof PopupLeadSchema>;

export const POPUP_LEAD_DUPLICATE_MS = 60 * 60 * 1000;

declare global {
  // A single Hostinger Docker process keeps this map between requests and during Next.js hot reloads.
  // A future multi-instance deployment should replace it with Redis or a database uniqueness key.
  var __aureumPopupPhoneReservations: Map<string, number> | undefined;
}

const phoneReservations = globalThis.__aureumPopupPhoneReservations ?? new Map<string, number>();
globalThis.__aureumPopupPhoneReservations = phoneReservations;

function pruneExpiredReservations(now: number) {
  for (const [phone, submittedAt] of phoneReservations) {
    if (now - submittedAt >= POPUP_LEAD_DUPLICATE_MS) phoneReservations.delete(phone);
  }
}

/** Atomically reserves a normalized number for the current process. */
export function reservePopupLeadPhone(phone: string, now = Date.now()) {
  pruneExpiredReservations(now);
  if (phoneReservations.has(phone)) return false;
  phoneReservations.set(phone, now);
  return true;
}

/** Releases a reservation when downstream delivery fails, allowing a legitimate retry. */
export function releasePopupLeadPhone(phone: string) {
  phoneReservations.delete(phone);
}

export function resetPopupLeadReservationsForTests() {
  phoneReservations.clear();
}
