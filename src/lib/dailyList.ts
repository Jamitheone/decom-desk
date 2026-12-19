import type { Plan } from './plan';
import { PLAN_TABLE } from './plan';

// State persisted by the caller (AsyncStorage JSON). Pure logic here.
export type ListState = { unlocked: string[]; day: string; todayIds: string[]; lastNowMs: number };
export const emptyState = (): ListState => ({ unlocked: [], day: '', todayIds: [], lastNowMs: 0 });

export const localDay = (ms: number) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

/** Hand out up to the plan's daily limit of rows never unlocked before. */
export function dealToday(state: ListState, allIds: string[], plan: Plan, nowMs: number): ListState {
  // Clock set backwards: act as if no time passed, so no extra rows.
  const now = Math.max(nowMs, state.lastNowMs);
  const day = localDay(now);
  const s = { ...state, lastNowMs: now };
  if (plan !== 'free') return { ...s, day, unlocked: allIds, todayIds: allIds };
  if (s.day === day) return s; // already dealt today; restart safe
  const limit = PLAN_TABLE.free.dailyLimit;
  const fresh = allIds.filter((id) => !s.unlocked.includes(id)).slice(0, limit);
  return { ...s, day, todayIds: fresh, unlocked: [...s.unlocked, ...fresh] };
}

/** Rows the user may see: everything unlocked (never taken away), unlimited sees all. */
export const visibleIds = (s: ListState, allIds: string[], plan: Plan) =>
  plan === 'free' ? allIds.filter((id) => s.unlocked.includes(id)) : allIds;

export const atDailyCap = (s: ListState, plan: Plan) =>
  plan === 'free' && s.todayIds.length >= PLAN_TABLE.free.dailyLimit;
