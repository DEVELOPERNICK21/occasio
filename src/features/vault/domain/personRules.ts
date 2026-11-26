import { normalizeIndiaPhone } from '../../auth/domain/phone';
import type {
  CreatePersonInput,
  PersonDate,
  PersonDraft,
  RelationshipType,
} from './types';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type PersonValidationResult =
  | { ok: true; input: CreatePersonInput }
  | { ok: false; error: string };

function parsePersonDate(monthRaw: string, dayRaw: string): PersonDate | null {
  const month = Number.parseInt(monthRaw.trim(), 10);
  const day = Number.parseInt(dayRaw.trim(), 10);

  if (!monthRaw.trim() && !dayRaw.trim()) {
    return null;
  }

  if (
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return null;
  }

  return { month, day };
}

/** Parse dd/mm or dd/mm/yyyy into month + day strings for the draft. */
export function parseBirthdayInput(
  raw: string,
): { month: string; day: string } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const parts = trimmed.split('/').map((part) => part.trim());
  if (parts.length < 2) return null;

  const day = Number.parseInt(parts[0] ?? '', 10);
  const month = Number.parseInt(parts[1] ?? '', 10);

  if (
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return null;
  }

  return { month: String(month), day: String(day) };
}

/**
 * The consent flags written with a person: `email` always, `whatsapp` only when there is a number. A `whatsapp: false`
 * for everyone is what made every save fail on Firestore rules that still allowed `email` alone, so a person with no
 * WhatsApp number now writes exactly what those rules accept.
 */
export function deliveryConsentFor(
  input: Pick<CreatePersonInput, 'email' | 'emailConsent' | 'whatsapp' | 'whatsappConsent'>,
): { email: boolean; whatsapp?: boolean } {
  const consent: { email: boolean; whatsapp?: boolean } = {
    email: Boolean(input.email) && input.emailConsent,
  };
  if (input.whatsapp) consent.whatsapp = input.whatsappConsent;
  return consent;
}

export function formatBirthdayInput(monthRaw: string, dayRaw: string): string {
  const month = monthRaw.trim();
  const day = dayRaw.trim();
  if (!month && !day) return '';
  if (!month || !day) return day || month;
  return `${day.padStart(2, '0')}/${month.padStart(2, '0')}`;
}

export function validatePersonDraft(
  draft: PersonDraft,
  options: { autoSendBirthday: boolean; autoSendAnniversary?: boolean },
): PersonValidationResult {
  const autoSendAnniversary = options.autoSendAnniversary ?? false;
  const personName = draft.personName.trim();
  if (personName.length < 1 || personName.length > 80) {
    return { ok: false, error: 'Enter a name (1–80 characters).' };
  }

  if (!draft.relationshipType) {
    return { ok: false, error: 'Pick a relationship.' };
  }

  const birthday = parsePersonDate(draft.birthdayMonth, draft.birthdayDay);
  if (
    (draft.birthdayMonth.trim() || draft.birthdayDay.trim()) &&
    birthday === null
  ) {
    return { ok: false, error: 'Birthday must be a valid month (1–12) and day (1–31).' };
  }

  if (options.autoSendBirthday && !birthday) {
    return { ok: false, error: 'Add a birthday before enabling auto-send.' };
  }

  const anniversary = parsePersonDate(draft.anniversaryMonth, draft.anniversaryDay);
  if (
    (draft.anniversaryMonth.trim() || draft.anniversaryDay.trim()) &&
    anniversary === null
  ) {
    return {
      ok: false,
      error: 'Anniversary must be a valid month (1–12) and day (1–31).',
    };
  }

  if (autoSendAnniversary && !anniversary) {
    return { ok: false, error: 'Add an anniversary before enabling auto-send.' };
  }

  const whatsappRaw = draft.whatsapp.trim();
  const whatsapp = whatsappRaw ? normalizeIndiaPhone(whatsappRaw) : null;
  if (whatsappRaw && !whatsapp) {
    return { ok: false, error: 'Enter a valid WhatsApp number or leave blank.' };
  }

  const emailRaw = draft.email.trim();
  const email = emailRaw || null;
  if (email && !EMAIL_PATTERN.test(email)) {
    return { ok: false, error: 'Enter a valid email address or leave blank.' };
  }
  if (email && !draft.emailConsent) {
    return {
      ok: false,
      error: 'Confirm they agreed to get cards by email, or clear the email.',
    };
  }

  return {
    ok: true,
    input: {
      personName,
      relationshipType: draft.relationshipType as RelationshipType,
      birthday,
      anniversary,
      whatsapp,
      whatsappConsent: whatsapp !== null && draft.whatsappConsent,
      email,
      emailConsent: email !== null && draft.emailConsent,
      autoSendBirthday: options.autoSendBirthday,
      autoSendAnniversary,
    },
  };
}

export function formatPersonDate(date: PersonDate): string {
  const monthNames = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  return `${date.day} ${monthNames[date.month - 1] ?? '?'}`;
}

/** Days until next occurrence of month/day (0 = today). */
export function daysUntilPersonDate(date: PersonDate, now = new Date()): number {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const year = today.getFullYear();
  let next = new Date(year, date.month - 1, date.day);
  if (next < today) {
    next = new Date(year + 1, date.month - 1, date.day);
  }
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((next.getTime() - today.getTime()) / msPerDay);
}
