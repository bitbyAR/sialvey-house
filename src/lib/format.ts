// Pure date and money helpers, shared by server and browser.
// Dates are "YYYY-MM-DD" strings and months "YYYY-MM", so no time-zone drift.

export const TIME_ZONE = 'Asia/Karachi';

export function todayISO(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(now);
}

export function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value
    && value >= '2000-01-01' && value <= '2100-12-31';
}

export function isValidMonth(value: string): boolean {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(value) && value >= '2000-01' && value <= '2100-12';
}

export function monthOf(date: string): string {
  return date.slice(0, 7);
}

export function addMonths(month: string, delta: number): string {
  const [y, m] = month.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1 + delta, 1)).toISOString().slice(0, 7);
}

export function monthStart(month: string): string {
  return `${month}-01`;
}

/** Records dated before this are "old": we keep this month and last month. */
export function retentionCutoff(today: string): string {
  return monthStart(addMonths(monthOf(today), -1));
}

function locale(lang: 'en' | 'ur'): string {
  return lang === 'ur' ? 'ur-PK-u-nu-latn-ca-gregory' : 'en-GB';
}

function fmt(date: string, lang: 'en' | 'ur', options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(locale(lang), { timeZone: 'UTC', ...options })
    .format(new Date(`${date}T00:00:00Z`));
}

export const dayName = (date: string, lang: 'en' | 'ur') => fmt(date, lang, { weekday: 'long' });
export const formatDate = (date: string, lang: 'en' | 'ur') =>
  fmt(date, lang, { day: 'numeric', month: 'short', year: 'numeric' });
export const formatMonth = (month: string, lang: 'en' | 'ur') =>
  fmt(monthStart(month), lang, { month: 'long', year: 'numeric' });

/** Sum in paisa so that 0.1 + 0.2 stays exact. */
export function sum(values: number[]): number {
  return values.reduce((total, v) => total + Math.round(v * 100), 0) / 100;
}

export function formatNumber(value: number): string {
  // Paisa only when there are some: 1,500 but 1,500.50
  const digits = Math.round(value * 100) % 100 === 0 ? 0 : 2;
  return new Intl.NumberFormat('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
}

/** Accepts "1500", "1,500" or "1500.50". Returns null for anything else. */
export function parseAmount(input: string): number | null {
  const text = input.replace(/[,\s]/g, '')
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
  if (!/^\d+(\.\d{1,2})?$/.test(text)) return null;
  const n = Number(text);
  return n > 0 && n <= 1_000_000_000 ? n : null;
}
