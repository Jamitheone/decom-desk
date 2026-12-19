export type Plan = 'free' | 'unlimited' | 'staley-os';
export const PLAN_TABLE: Record<Plan, { dailyLimit: number; crm: boolean; filters: boolean; export: boolean }> = {
  free: { dailyLimit: 10, crm: false, filters: false, export: false },
  unlimited: { dailyLimit: Infinity, crm: false, filters: true, export: true },
  'staley-os': { dailyLimit: Infinity, crm: true, filters: true, export: true },
};
export const DAILY_CAP_MESSAGE = "that is today's 10, come back tomorrow or go unlimited";
export const HEADLINE = 'Always updated. Never stale.';
// Unlimited sheet copy. No price until README decision 1 is made.
export const UNLIMITED_POINTS = [
  'The whole list, not just 10 a day',
  'Every row shows when it was last checked',
  'Old rows drop off. A dead number pulls the row for re-check',
  'Filters by metro and trigger, and export',
];
