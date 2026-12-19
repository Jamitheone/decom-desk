export type Stage = 'new' | 'contacted' | 'walkthrough' | 'quoted' | 'won' | 'lost';
export const STAGES: Stage[] = ['new', 'contacted', 'walkthrough', 'quoted', 'won', 'lost'];

export type Note = { atMs: number; text: string };

export type Prospect = {
  id: string;
  company: string;
  contact: string;
  role: string;
  phone: string;
  email: string;
  stage: Stage;
  stageName?: string; // real CRM stage name, shown instead of `stage` when present
  source: string; // why they likely need a decommission
  trigger: 'move' | 'lease-end' | 'closure' | 'consolidation';
  metro: string;
  checkedAtMs: number; // last verified, drives freshness
  lastTouchMs: number | null;
  notes: Note[];
  needsRecheck?: boolean;
};

export type Job = {
  id: string;
  name: string;
  squareFeet: number;
  floors: number;
  workstations: number;
  freightElevator: boolean;
  dock: boolean;
  start: string; // ISO date
  end: string;
  done: Record<string, boolean>; // checklist key -> ticked
};
