import type { Settings } from '../types';
import { formatClock, toDateKey } from '../utils';

/** Work out today's gate schedule (special date > weekend > weekday). */
export function gateToday(settings: Settings, now = new Date()) {
  const key = toDateKey(now);
  const special = settings.gate.special.find((s) => s.date === key);
  const weekend = now.getDay() === 0 || now.getDay() === 6;
  const open = weekend ? settings.gate.weekendOpen : settings.gate.weekdayOpen;
  const close = special?.close ?? (weekend ? settings.gate.weekendClose : settings.gate.weekdayClose);
  const [ch, cm] = close.split(':').map(Number);
  const [oh, om] = open.split(':').map(Number);
  const closeAt = new Date(now);
  closeAt.setHours(ch, cm, 0, 0);
  const openAt = new Date(now);
  openAt.setHours(oh, om, 0, 0);
  const isOpen = now >= openAt && now < closeAt;
  return {
    open,
    close,
    openLabel: formatClock(open),
    closeLabel: formatClock(close),
    label: special ? special.label : weekend ? 'Weekend timings' : 'Weekday timings',
    isSpecial: Boolean(special),
    isOpen,
    msToClose: closeAt.getTime() - now.getTime(),
    msToOpen: openAt.getTime() - now.getTime(),
  };
}

export function formatCountdown(ms: number) {
  if (ms <= 0) return '0m';
  const totalMin = Math.floor(ms / 60000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return h ? `${h}h ${m}m` : `${m}m`;
}
