import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { dealToday, emptyState, visibleIds, type ListState } from './dailyList';
import { visibleRows, reportBad } from './fresh';
import { MOCK_JOBS, MOCK_NOW, MOCK_PROSPECTS } from './mock';
import type { Plan } from './plan';
import type { Job, Prospect, Stage } from './types';

export const MOCK_CODE = '123456'; // mocked sign in, M2 replaces with the API
export const CHECKLIST = ['Square feet measured', 'Floors counted', 'Workstations counted', 'Freight elevator checked', 'Dock checked', 'Dates confirmed'];

type Saved = { signedIn: boolean; plan: Plan; list: ListState; prospects: Prospect[]; jobs: Job[] };
const KEY = 'decomdesk.v1';
const TOKEN_KEY = 'decomdesk.token';
export const API_BASE = process.env.EXPO_PUBLIC_API_BASE; // unset = mock mode, set = live read-only mode
export const LIVE = !!API_BASE;
const fresh = (): Saved => ({ signedIn: false, plan: 'free', list: emptyState(), prospects: MOCK_PROSPECTS, jobs: MOCK_JOBS });

// ponytail: demo runs on the pinned mock clock so mock rows stay fresh. M2 swaps to Date.now() with the API.
const clock = () => MOCK_NOW;

function useStoreState() {
  const [s, setS] = useState<Saved>(fresh);
  const [ready, setReady] = useState(false);
  const [token, setTokenState] = useState<string | null>(null);
  useEffect(() => {
    Promise.all([AsyncStorage.getItem(KEY), AsyncStorage.getItem(TOKEN_KEY)]).then(([raw, tok]) => {
      if (raw) setS(JSON.parse(raw));
      setTokenState(tok);
      setReady(true);
    });
  }, []);
  const setToken = (t: string | null) => {
    setTokenState(t);
    if (t) AsyncStorage.setItem(TOKEN_KEY, t);
    else AsyncStorage.removeItem(TOKEN_KEY);
  };
  const update = (f: (x: Saved) => Saved) =>
    setS((x) => {
      const n = f(x);
      if (!LIVE) AsyncStorage.setItem(KEY, JSON.stringify(n)); // live mode keeps only the token (a queued write here stalled the token write)
      return n;
    });
  const now = clock();
  const dealt = useMemo(() => dealToday(s.list, s.prospects.map((p) => p.id), s.plan, now), [s.list, s.prospects, s.plan, now]);
  useEffect(() => {
    if (dealt !== s.list && ready) update((x) => ({ ...x, list: dealt }));
  }, [dealt, ready]);
  const ids = visibleIds(dealt, s.prospects.map((p) => p.id), s.plan);
  const rows = visibleRows(s.prospects.filter((p) => ids.includes(p.id)), now);
  const patch = (id: string, f: (p: Prospect) => Prospect) =>
    update((x) => ({ ...x, prospects: x.prospects.map((p) => (p.id === id ? f(p) : p)) }));
  return {
    ready, now, plan: s.plan, signedIn: LIVE ? !!token : s.signedIn, token, setToken, list: dealt, rows, jobs: s.jobs,
    signIn: (code: string) => { const ok = code.trim() === MOCK_CODE; if (ok) update((x) => ({ ...x, signedIn: true })); return ok; },
    signOut: () => (LIVE ? setToken(null) : update((x) => ({ ...x, signedIn: false }))),
    setPlan: (plan: Plan) => update((x) => ({ ...x, plan })),
    addNote: (id: string, text: string) => text.trim() && patch(id, (p) => ({ ...p, lastTouchMs: now, notes: [{ atMs: now, text: text.trim() }, ...p.notes] })),
    moveStage: (id: string, stage: Stage) => patch(id, (p) => ({ ...p, stage })),
    report: (id: string) => patch(id, reportBad),
    toggleCheck: (id: string, key: string) =>
      update((x) => ({ ...x, jobs: x.jobs.map((j) => (j.id === id ? { ...j, done: { ...j.done, [key]: !j.done[key] } } : j)) })),
  };
}

type Store = ReturnType<typeof useStoreState>;
const Ctx = createContext<Store | null>(null);
export const StoreProvider = ({ children }: { children: ReactNode }) => <Ctx.Provider value={useStoreState()}>{children}</Ctx.Provider>;
export const useStore = () => useContext(Ctx)!;
