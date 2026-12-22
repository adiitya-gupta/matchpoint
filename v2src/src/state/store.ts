import { create } from "zustand";
import { DEFAULT_PREFS, DEFAULT_PROFILE } from "../core/prefs";
import { FAMS } from "../core/families";
import type { Job, Prefs, Profile, TrackStatus, Tracked } from "../core/types";
import type { Notif } from "../core/notify";

const KEY = "mp2";
export type Tab = "matches" | "applied" | "alerts" | "profile";

interface Persisted {
  profile: Profile; prefs: Prefs; track: Record<string, Tracked>; skip: Record<string, number>;
  onboarded: boolean; swipeTip: boolean; notifs: Notif[]; lastVisit: number; sentLog: number[]; updatedAt: number;
}
interface State extends Persisted {
  tab: Tab;
  jobs: Job[]; jobsAt: number | null; loading: boolean; loadError: string;
  toast: { text: string; undo?: () => void; id: number } | null;
  setTab: (t: Tab) => void;
  setProfile: (p: Partial<Profile>) => void;
  setPrefs: (p: Partial<Prefs>, userTouched?: boolean) => void;
  resetPrefs: () => void;
  setJobs: (jobs: Job[], at: number | null) => void;
  setLoading: (b: boolean, err?: string) => void;
  track_: (j: Job, status: TrackStatus) => void;
  setStatus: (id: string, s: TrackStatus) => void;
  untrack: (id: string) => void;
  skipJob: (id: string, on?: boolean) => void;
  completeOnboarding: () => void;
  markSwipeTip: () => void;
  addNotifs: (n: Notif[]) => void;
  readAll: () => void;
  readOne: (id: string) => void;
  logSent: () => void;
  showToast: (text: string, undo?: () => void) => void;
  hydrate: (p: Partial<Persisted>) => void;
  touchVisit: () => void;
}

const fresh = (): Persisted => ({
  profile: { ...DEFAULT_PROFILE }, prefs: { ...DEFAULT_PREFS }, track: {}, skip: {},
  onboarded: false, swipeTip: false, notifs: [], lastVisit: Date.now(), sentLog: [], updatedAt: 0,
});

export function loadPersisted(): Persisted {
  const base = fresh();
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "null");
    if (!raw) return base;
    const profile = { ...base.profile, ...raw.profile };
    profile.roles = (Array.isArray(profile.roles) ? profile.roles : []).filter((k: string) => FAMS[k]);
    profile.skills = Array.isArray(profile.skills) ? profile.skills : [];
    return { ...base, ...raw, profile, prefs: { ...base.prefs, ...raw.prefs } };
  } catch { return base; }
}

const pick = (s: State): Persisted => ({
  profile: s.profile, prefs: s.prefs, track: s.track, skip: s.skip, onboarded: s.onboarded, swipeTip: s.swipeTip,
  notifs: s.notifs, lastVisit: s.lastVisit, sentLog: s.sentLog, updatedAt: s.updatedAt,
});

let toastId = 0;
export const useStore = create<State>((set, get) => ({
  ...loadPersisted(),
  tab: "matches", jobs: [], jobsAt: null, loading: false, loadError: "", toast: null,
  setTab: (tab) => set({ tab }),
  setProfile: (p) => set((s) => ({ profile: { ...s.profile, ...p }, updatedAt: Date.now() })),
  setPrefs: (p, userTouched = true) => set((s) => ({ prefs: { ...s.prefs, ...p, touched: s.prefs.touched || userTouched }, updatedAt: Date.now() })),
  resetPrefs: () => set({ prefs: { ...DEFAULT_PREFS }, updatedAt: Date.now() }),
  setJobs: (jobs, at) => set({ jobs, jobsAt: at }),
  setLoading: (loading, err = "") => set({ loading, loadError: err }),
  track_: (j, status) => set((s) => ({
    track: { ...s.track, [j.id]: { status, date: status === "applied" ? Date.now() : s.track[j.id]?.date, job: { id: j.id, title: j.title, company: j.company, url: j.url, applyUrl: j.applyUrl, location: j.location, emails: j.emails } } },
    updatedAt: Date.now(),
  })),
  setStatus: (id, status) => set((s) => s.track[id] ? { track: { ...s.track, [id]: { ...s.track[id], status, date: status === "applied" && !s.track[id].date ? Date.now() : s.track[id].date } }, updatedAt: Date.now() } : {}),
  untrack: (id) => set((s) => { const t = { ...s.track }; delete t[id]; return { track: t, updatedAt: Date.now() }; }),
  skipJob: (id, on = true) => set((s) => { const k = { ...s.skip }; if (on) k[id] = 1; else delete k[id]; return { skip: k, updatedAt: Date.now() }; }),
  completeOnboarding: () => set({ onboarded: true, updatedAt: Date.now() }),
  markSwipeTip: () => set({ swipeTip: true }),
  addNotifs: (n) => set((s) => {
    const have = new Set(s.notifs.map((x) => x.id));
    const add = n.filter((x) => !have.has(x.id));
    return add.length ? { notifs: [...add, ...s.notifs].slice(0, 60) } : {};
  }),
  readAll: () => set((s) => ({ notifs: s.notifs.map((n) => ({ ...n, read: true })) })),
  readOne: (id) => set((s) => ({ notifs: s.notifs.map((n) => n.id === id ? { ...n, read: true } : n) })),
  logSent: () => set((s) => ({ sentLog: [...s.sentLog.filter((t) => Date.now() - t < 864e5), Date.now()] })),
  showToast: (text, undo) => { const id = ++toastId; set({ toast: { text, undo, id } }); setTimeout(() => { if (get().toast?.id === id) set({ toast: null }); }, undo ? 5000 : 2600); },
  hydrate: (p) => set((s) => ({ ...s, ...p })),
  touchVisit: () => set({ lastVisit: Date.now() }),
}));

let t: ReturnType<typeof setTimeout> | undefined;
useStore.subscribe((s) => {
  clearTimeout(t);
  t = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(pick(s))); } catch { /* storage full */ } }, 250);
});
export const persistedOf = pick;
