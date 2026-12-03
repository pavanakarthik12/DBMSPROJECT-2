export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}

let idCounter = 0;
export function uid(prefix = 'id') {
  idCounter = (idCounter + 1) % 1_000_000;
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}${idCounter.toString(36)}${rand}`;
}

export function nowISO() {
  return new Date().toISOString();
}

/** YYYY-MM-DD in local time */
export function toDateKey(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function todayKey() {
  return toDateKey(new Date());
}

export function parseDate(value: string) {
  // Date-only strings are interpreted as local dates.
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  return new Date(value);
}

const dateFmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const shortDateFmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' });
const timeFmt = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true });

export function formatDate(value?: string | null) {
  if (!value) return '—';
  const d = parseDate(value);
  return Number.isNaN(d.getTime()) ? '—' : dateFmt.format(d);
}

export function formatShortDate(value?: string | null) {
  if (!value) return '—';
  const d = parseDate(value);
  return Number.isNaN(d.getTime()) ? '—' : shortDateFmt.format(d);
}

export function formatDateTime(value?: string | null) {
  if (!value) return '—';
  const d = parseDate(value);
  if (Number.isNaN(d.getTime())) return '—';
  return `${dateFmt.format(d)}, ${timeFmt.format(d)}`;
}

export function formatTime(value?: string | null) {
  if (!value) return '—';
  const d = parseDate(value);
  return Number.isNaN(d.getTime()) ? '—' : timeFmt.format(d);
}

/** "21:30" → "9:30 PM" */
export function formatClock(hhmm: string) {
  if (!/^\d{1,2}:\d{2}$/.test(hhmm)) return hhmm;
  const [h, m] = hhmm.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function relativeTime(value: string) {
  const d = parseDate(value).getTime();
  const diff = Date.now() - d;
  const abs = Math.abs(diff);
  const min = 60_000;
  const hour = 60 * min;
  const day = 24 * hour;
  const future = diff < 0;
  const fmt = (n: number, unit: string) => (future ? `in ${n}${unit}` : `${n}${unit} ago`);
  if (abs < min) return 'just now';
  if (abs < hour) return fmt(Math.round(abs / min), 'm');
  if (abs < day) return fmt(Math.round(abs / hour), 'h');
  if (abs < 7 * day) return fmt(Math.round(abs / day), 'd');
  return formatDate(value);
}

const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
export function formatINR(amount: number) {
  return inr.format(amount);
}

export function formatNumber(n: number) {
  return new Intl.NumberFormat('en-IN').format(n);
}

export function pct(part: number, total: number) {
  if (!total) return 0;
  return Math.round((part / total) * 100);
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
}

export function daysBetween(a: string, b: string) {
  const ms = parseDate(b).getTime() - parseDate(a).getTime();
  return Math.round(ms / 86_400_000);
}

export function addDays(date: Date, days: number) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export function titleCase(s: string) {
  return s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export function includesQuery(haystack: (string | number | undefined | null)[], q: string) {
  const query = q.trim().toLowerCase();
  if (!query) return true;
  return haystack.some((h) => h !== undefined && h !== null && String(h).toLowerCase().includes(query));
}

export function sum(values: number[]) {
  return values.reduce((a, b) => a + b, 0);
}

export function avg(values: number[]) {
  return values.length ? sum(values) / values.length : 0;
}

export function groupCount<T>(items: T[], key: (item: T) => string) {
  const out: Record<string, number> = {};
  for (const item of items) {
    const k = key(item);
    out[k] = (out[k] ?? 0) + 1;
  }
  return out;
}

/** The next calendar occurrence of month/day on or after `from` (month is 1–12). */
export function nextOccurrence(month: number, dayOfMonth: number, from = new Date()) {
  const start = new Date(from);
  start.setHours(0, 0, 0, 0);
  const d = new Date(start.getFullYear(), month - 1, dayOfMonth);
  if (d < start) d.setFullYear(d.getFullYear() + 1);
  return d;
}
