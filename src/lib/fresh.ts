import type { Prospect } from './types';
const DAY = 86_400_000;
export const FRESH_WINDOW_DAYS = 14;

export const isFresh = (p: Prospect, now: number) =>
  !p.needsRecheck && now - p.checkedAtMs <= FRESH_WINDOW_DAYS * DAY;

export const visibleRows = (rows: Prospect[], now: number) => rows.filter((p) => isFresh(p, now));

export function checkedLabel(checkedAtMs: number, now: number): string {
  const d = Math.floor(Math.max(0, now - checkedAtMs) / DAY);
  if (d === 0) return 'checked today';
  return d === 1 ? 'checked 1 day ago' : `checked ${d} days ago`;
}

export const reportBad = (p: Prospect): Prospect => ({ ...p, needsRecheck: true });
