import type { Job, Prospect } from './types';

// All companies and people below are invented. Phone numbers use the 555-01xx fictional range.
const DAY = 86_400_000;
export const MOCK_NOW = Date.UTC(2026, 10, 10, 15, 0, 0);

const seed: [string, string, string, string, Prospect['trigger'], string][] = [
  ['Northwind Dynamics', 'Ana Ruiz', 'Facilities Director', 'lease ends Q1', 'lease-end', 'Tampa'],
  ['Harbor Lane Legal', 'Dev Patel', 'Office Manager', 'moving to a smaller suite', 'move', 'Miami'],
  ['Copperfield Analytics', 'Mia Chen', 'VP Operations', 'consolidating two floors', 'consolidation', 'Orlando'],
  ['Bluebird Freight', 'Tom Okafor', 'Real Estate Lead', 'closing regional office', 'closure', 'Jacksonville'],
  ['Summit Ridge Partners', 'Lena Novak', 'COO', 'lease ends Q2', 'lease-end', 'Denver'],
  ['Alder & Finch', 'Sam Brooks', 'Admin Director', 'relocating HQ', 'move', 'Atlanta'],
  ['Meridian Care Group', 'Priya Shah', 'Facilities Manager', 'merging clinics', 'consolidation', 'Dallas'],
  ['Lakeshore Software', 'Jon Weber', 'Head of Workplace', 'going fully remote', 'closure', 'Chicago'],
  ['Granite Peak Realty', 'Kim Alvarez', 'Operations Manager', 'lease ends Q1', 'lease-end', 'Phoenix'],
  ['Ironbridge Tools', 'Ray Collins', 'Plant Manager', 'downsizing office wing', 'consolidation', 'Kansas City'],
  ['Pinecrest Media', 'Zoe Hart', 'Office Manager', 'moving downtown', 'move', 'Nashville'],
  ['Redwood Capital Co', 'Ian Frost', 'Director of Admin', 'closing branch', 'closure', 'Charlotte'],
];

export const MOCK_PROSPECTS: Prospect[] = seed.map(([company, contact, role, source, trigger, metro], i) => ({
  id: `p${i + 1}`,
  company,
  contact,
  role,
  phone: `+1555010${String(i).padStart(2, '0')}`,
  email: `${contact.split(' ')[0].toLowerCase()}@example.com`,
  stage: i < 4 ? 'new' : i < 7 ? 'contacted' : i < 9 ? 'walkthrough' : i < 11 ? 'quoted' : 'new',
  source,
  trigger,
  metro,
  checkedAtMs: MOCK_NOW - (i % 5) * DAY - 3_600_000,
  lastTouchMs: i < 4 ? null : MOCK_NOW - (i + 1) * DAY,
  notes: i < 4 ? [] : [{ atMs: MOCK_NOW - (i + 1) * DAY, text: 'Left a voicemail.' }],
}));

export const MOCK_JOBS: Job[] = [
  { id: 'j1', name: 'Northwind 3rd floor', squareFeet: 18000, floors: 1, workstations: 90, freightElevator: true, dock: true, start: '2026-12-01', end: '2026-12-03', done: {} },
  { id: 'j2', name: 'Harbor Lane suite 400', squareFeet: 6500, floors: 1, workstations: 28, freightElevator: false, dock: false, start: '2026-12-10', end: '2026-12-11', done: {} },
  { id: 'j3', name: 'Copperfield two floors', squareFeet: 42000, floors: 2, workstations: 210, freightElevator: true, dock: true, start: '2027-01-12', end: '2027-01-16', done: {} },
];
