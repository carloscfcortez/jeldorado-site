import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { OpeningHoursDay, SiteSettings } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '');
export const BUSINESS_TIMEZONE = 'America/Cuiaba';

export function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

/* ── Contato ──────────────────────────────────────────────────────────────── */

export function whatsappUrl(number: string, message?: string) {
  const digits = number.replace(/\D/g, '');
  if (!digits) return '';
  const text = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${digits}${text}`;
}

export function telHref(phone: string) {
  const digits = phone.replace(/\D/g, '');
  return digits ? `tel:+55${digits.replace(/^55/, '')}` : '';
}

type AddressFields = Pick<
  SiteSettings,
  'addressStreet' | 'addressDistrict' | 'addressCity' | 'addressState' | 'addressZip'
>;

export function formatAddress(s: AddressFields) {
  const line1 = [s.addressStreet, s.addressDistrict].filter(Boolean).join(', ');
  const city = [s.addressCity, s.addressState].filter(Boolean).join(' – ');
  const line2 = [city, s.addressZip].filter(Boolean).join(', ');
  return { line1, line2, full: [line1, line2].filter(Boolean).join(', ') };
}

/** Máscara (65) 99999-9999 enquanto digita. */
export function maskPhone(value: string) {
  const d = value.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : '';
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

/* ── Horário de funcionamento ─────────────────────────────────────────────── */

export const WEEKDAYS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
export const WEEKDAYS_SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

/** "07:30" → "7h30", "18:00" → "18h" */
export function formatTime(hhmm: string) {
  const [h, m] = hhmm.split(':');
  if (!h) return '';
  return `${Number(h)}h${m && m !== '00' ? m : ''}`;
}

export function periodsOf(day: OpeningHoursDay | undefined) {
  if (!day || day.closed) return [];
  return [
    [day.open1, day.close1],
    [day.open2, day.close2],
  ].filter(([o, c]) => o && c) as [string, string][];
}

export function formatDayHours(day: OpeningHoursDay | undefined) {
  const periods = periodsOf(day);
  if (!periods.length) return 'Fechado';
  return periods.map(([o, c]) => `${formatTime(o)}–${formatTime(c)}`).join(' e ');
}

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + (m || 0);
};

/** Dia da semana e minutos atuais no fuso da empresa (Cuiabá). */
export function nowInBusinessTz(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: BUSINESS_TIMEZONE,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
  return { day, minutes: Number(get('hour')) * 60 + Number(get('minute')) };
}

export type OpenStatus = { open: boolean; label: string };

export function getOpenStatus(hours: OpeningHoursDay[], date = new Date()): OpenStatus | null {
  if (!hours.some((d) => periodsOf(d).length)) return null;
  const { day, minutes } = nowInBusinessTz(date);
  const byDay = (d: number) => hours.find((h) => h.day === d);

  for (const [open, close] of periodsOf(byDay(day))) {
    if (minutes >= toMinutes(open) && minutes < toMinutes(close)) {
      return { open: true, label: `Aberto agora, fecha às ${formatTime(close)}` };
    }
  }

  // Próxima abertura: ainda hoje ou nos próximos dias.
  const laterToday = periodsOf(byDay(day)).find(([open]) => toMinutes(open) > minutes);
  if (laterToday) return { open: false, label: `Fechado, abre às ${formatTime(laterToday[0])}` };

  for (let i = 1; i <= 7; i++) {
    const next = (day + i) % 7;
    const [first] = periodsOf(byDay(next));
    if (first) {
      const when = i === 1 ? 'amanhã' : WEEKDAYS[next].toLowerCase();
      return { open: false, label: `Fechado, abre ${when} às ${formatTime(first[0])}` };
    }
  }
  return null;
}
