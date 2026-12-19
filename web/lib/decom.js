// src/lib/types.ts
var STAGES = ["new", "contacted", "walkthrough", "quoted", "won", "lost"];

// src/lib/plan.ts
var PLAN_TABLE = {
  free: { dailyLimit: 10, crm: false, filters: false, export: false },
  unlimited: { dailyLimit: Infinity, crm: false, filters: true, export: true },
  "staley-os": { dailyLimit: Infinity, crm: true, filters: true, export: true }
};
var DAILY_CAP_MESSAGE = "that is today's 10, come back tomorrow or go unlimited";
var HEADLINE = "Always updated. Never stale.";
var UNLIMITED_POINTS = [
  "The whole list, not just 10 a day",
  "Every row shows when it was last checked",
  "Old rows drop off. A dead number pulls the row for re-check",
  "Filters by metro and trigger, and export"
];

// src/lib/estimate.ts
var RATIOS = { sqftPerCrewDay: 2500, crewSize: 4, workstationsPerTruck: 40 };
function estimate(squareFeet, workstations) {
  const sf = Math.max(0, squareFeet);
  const crewDays = Math.ceil(sf / RATIOS.sqftPerCrewDay);
  return {
    crewDays,
    crewSize: RATIOS.crewSize,
    trucks: Math.ceil(Math.max(0, workstations) / RATIOS.workstationsPerTruck)
  };
}

// src/lib/dailyList.ts
var emptyState = () => ({ unlocked: [], day: "", todayIds: [], lastNowMs: 0 });
var localDay = (ms) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};
function dealToday(state, allIds, plan, nowMs) {
  const now = Math.max(nowMs, state.lastNowMs);
  const day = localDay(now);
  const s = { ...state, lastNowMs: now };
  if (plan !== "free") return { ...s, day, unlocked: allIds, todayIds: allIds };
  if (s.day === day) return s;
  const limit = PLAN_TABLE.free.dailyLimit;
  const fresh = allIds.filter((id) => !s.unlocked.includes(id)).slice(0, limit);
  return { ...s, day, todayIds: fresh, unlocked: [...s.unlocked, ...fresh] };
}
var visibleIds = (s, allIds, plan) => plan === "free" ? allIds.filter((id) => s.unlocked.includes(id)) : allIds;
var atDailyCap = (s, plan) => plan === "free" && s.todayIds.length >= PLAN_TABLE.free.dailyLimit;

// src/lib/links.ts
var digits = (p) => p.replace(/[^\d+]/g, "");
var telLink = (phone) => `tel:${digits(phone)}`;
var smsLink = (phone, body) => `sms:${digits(phone)}${body ? `?body=${encodeURIComponent(body)}` : ""}`;
var mailLink = (email, subject) => `mailto:${email.trim()}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;

// src/lib/mock.ts
var DAY = 864e5;
var MOCK_NOW = Date.UTC(2026, 10, 10, 15, 0, 0);
var seed = [
  ["Northwind Dynamics", "Ana Ruiz", "Facilities Director", "lease ends Q1", "lease-end", "Tampa"],
  ["Harbor Lane Legal", "Dev Patel", "Office Manager", "moving to a smaller suite", "move", "Miami"],
  ["Copperfield Analytics", "Mia Chen", "VP Operations", "consolidating two floors", "consolidation", "Orlando"],
  ["Bluebird Freight", "Tom Okafor", "Real Estate Lead", "closing regional office", "closure", "Jacksonville"],
  ["Summit Ridge Partners", "Lena Novak", "COO", "lease ends Q2", "lease-end", "Denver"],
  ["Alder & Finch", "Sam Brooks", "Admin Director", "relocating HQ", "move", "Atlanta"],
  ["Meridian Care Group", "Priya Shah", "Facilities Manager", "merging clinics", "consolidation", "Dallas"],
  ["Lakeshore Software", "Jon Weber", "Head of Workplace", "going fully remote", "closure", "Chicago"],
  ["Granite Peak Realty", "Kim Alvarez", "Operations Manager", "lease ends Q1", "lease-end", "Phoenix"],
  ["Ironbridge Tools", "Ray Collins", "Plant Manager", "downsizing office wing", "consolidation", "Kansas City"],
  ["Pinecrest Media", "Zoe Hart", "Office Manager", "moving downtown", "move", "Nashville"],
  ["Redwood Capital Co", "Ian Frost", "Director of Admin", "closing branch", "closure", "Charlotte"]
];
var MOCK_PROSPECTS = seed.map(([company, contact, role, source, trigger, metro], i) => ({
  id: `p${i + 1}`,
  company,
  contact,
  role,
  phone: `+1555010${String(i).padStart(2, "0")}`,
  email: `${contact.split(" ")[0].toLowerCase()}@example.com`,
  stage: i < 4 ? "new" : i < 7 ? "contacted" : i < 9 ? "walkthrough" : i < 11 ? "quoted" : "new",
  source,
  trigger,
  metro,
  checkedAtMs: MOCK_NOW - i % 5 * DAY - 36e5,
  lastTouchMs: i < 4 ? null : MOCK_NOW - (i + 1) * DAY,
  notes: i < 4 ? [] : [{ atMs: MOCK_NOW - (i + 1) * DAY, text: "Left a voicemail." }]
}));
var MOCK_JOBS = [
  { id: "j1", name: "Northwind 3rd floor", squareFeet: 18e3, floors: 1, workstations: 90, freightElevator: true, dock: true, start: "2026-12-01", end: "2026-12-03", done: {} },
  { id: "j2", name: "Harbor Lane suite 400", squareFeet: 6500, floors: 1, workstations: 28, freightElevator: false, dock: false, start: "2026-12-10", end: "2026-12-11", done: {} },
  { id: "j3", name: "Copperfield two floors", squareFeet: 42e3, floors: 2, workstations: 210, freightElevator: true, dock: true, start: "2027-01-12", end: "2027-01-16", done: {} }
];
export {
  DAILY_CAP_MESSAGE,
  HEADLINE,
  MOCK_JOBS,
  MOCK_NOW,
  MOCK_PROSPECTS,
  PLAN_TABLE,
  RATIOS,
  STAGES,
  UNLIMITED_POINTS,
  atDailyCap,
  dealToday,
  emptyState,
  estimate,
  localDay,
  mailLink,
  smsLink,
  telLink,
  visibleIds
};
