import { Sheet } from "../components/Sheet";
import { useStore } from "../../state/store";
import type { JobType, Level, Mode } from "../../core/types";

const TYPES: JobType[] = ["internship", "full-time", "part-time", "contract"];
const LEVELS: [Level, string][] = [["intern", "Intern"], ["entry", "Fresher"], ["mid", "Mid"], ["senior", "Senior"]];
const MODES: Mode[] = ["remote", "hybrid", "onsite"];
const toggle = <T,>(a: T[], v: T) => (a.includes(v) ? a.filter((x) => x !== v) : [...a, v]);

export function FilterSheet({ count, onClose }: { count: number; onClose: () => void }) {
  const p = useStore((s) => s.prefs), set = useStore((s) => s.setPrefs), reset = useStore((s) => s.resetPrefs);
  return (
    <Sheet onClose={onClose} label="Filters">
      <div className="row" style={{ marginBottom: 12 }}><h2 className="grow" style={{ fontSize: 21 }}>Filters</h2><button className="btn ghost" onClick={reset}>Reset</button></div>
      <div className="stack" style={{ gap: 18 }}>
        <label className="field">Search<input value={p.q} placeholder="Title, company, city" onChange={(e) => set({ q: e.target.value })} /></label>
        <div className="stack" style={{ gap: 8 }}><b className="sm">Job type</b><div className="chips">{TYPES.map((t) => <button key={t} className={"toggle " + (p.types.includes(t) ? "on" : "")} onClick={() => set({ types: toggle(p.types, t) })}>{t}</button>)}</div></div>
        <div className="stack" style={{ gap: 8 }}><b className="sm">Level</b><div className="chips">{LEVELS.map(([k, l]) => <button key={k} className={"toggle " + (p.levels.includes(k) ? "on" : "")} onClick={() => set({ levels: toggle(p.levels, k) })}>{l}</button>)}</div></div>
        <div className="stack" style={{ gap: 8 }}><b className="sm">Work mode</b><div className="chips">{MODES.map((t) => <button key={t} className={"toggle " + (p.modes.includes(t) ? "on" : "")} onClick={() => set({ modes: toggle(p.modes, t) })}>{t}</button>)}</div></div>
        <div className="stack" style={{ gap: 8 }}><b className="sm">Region</b><div className="chips"><button className={"toggle " + (p.country ? "on" : "")} onClick={() => set({ country: p.country ? "" : "India" })}>All of India</button></div><span className="xs mut" style={{ fontWeight: 500 }}>On: jobs in any Indian city show up, not just the cities typed below.</span></div>
        <label className="field">Locations (comma separated)<input value={p.locs} onChange={(e) => set({ locs: e.target.value })} /><span className="xs mut" style={{ fontWeight: 500 }}>Add “Remote” to see remote jobs you can do from your country. Leave empty for everywhere.</span></label>
        <label className="field">Posted within
          <select value={p.posted} onChange={(e) => set({ posted: +e.target.value })}>{[[3, "3 days"], [7, "7 days"], [14, "14 days"], [30, "30 days"], [60, "60 days"], [0, "Any time"]].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        </label>
        <label className="field">Minimum match: {p.minScore}%<input type="range" min={0} max={90} step={5} value={p.minScore} onChange={(e) => set({ minScore: +e.target.value })} /></label>
        <div className="stack" style={{ gap: 10 }}>
          {([["fieldOnly", "Only jobs in my field"], ["hideRestricted", "Hide jobs limited to other countries"], ["hideMismatch", "Hide jobs needing more experience"], ["hideApplied", "Hide jobs I already applied to"], ["hideScam", "Hide possible scams"]] as const).map(([k, l]) => (
            <label key={k} className="row sm" style={{ fontWeight: 650 }}><input type="checkbox" checked={p[k]} onChange={(e) => set({ [k]: e.target.checked } as any)} style={{ width: 20, height: 20 }} />{l}</label>
          ))}
        </div>
      </div>
      <div className="sticky"><button className="btn block" onClick={onClose}>Show {count} jobs</button></div>
    </Sheet>
  );
}
