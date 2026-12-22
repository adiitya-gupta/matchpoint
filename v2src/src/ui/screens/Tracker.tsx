import { useStore } from "../../state/store";
import { trackerCsv } from "../../core/csv";
import { Pip } from "../components/Pip";
import type { TrackStatus } from "../../core/types";

const STATUS: TrackStatus[] = ["saved", "applied", "interview", "offer", "rejected"];
const COLOR: Record<TrackStatus, string> = { saved: "info", applied: "", interview: "warn", offer: "ok", rejected: "bad" };

export function Tracker() {
  const track = useStore((s) => s.track), setStatus = useStore((s) => s.setStatus), untrack = useStore((s) => s.untrack), setTab = useStore((s) => s.setTab);
  const items = Object.values(track).sort((a, b) => (b.date || 0) - (a.date || 0));
  const counts = STATUS.map((st) => [st, items.filter((i) => i.status === st).length] as const);
  const exportCsv = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([trackerCsv(track)], { type: "text/csv" })); a.download = "matchpoint-applications.csv"; a.click(); };
  if (!items.length) return (<div className="card empty screen"><Pip mood="sleep" size={96} /><h2>Nothing here yet</h2><p>Jobs you apply to or save show up here, so you can follow up on time.</p><button className="btn" onClick={() => setTab("matches")}>Find jobs</button></div>);
  return (
    <div className="stack screen">
      <div className="chips">{counts.map(([st, n]) => <span key={st} className={"chip " + COLOR[st]}>{st} {n}</span>)}</div>
      {items.map((t) => {
        const days = t.date ? Math.floor((Date.now() - t.date) / 864e5) : null;
        return (
          <article key={t.job.id} className="card jcard">
            <div className="row" style={{ alignItems: "flex-start" }}>
              <div className="grow"><h3>{t.job.title}</h3><p className="sm mut" style={{ marginTop: 3 }}>{t.job.company}{t.job.location ? " · " + t.job.location : ""}{days !== null ? ` · applied ${days === 0 ? "today" : days + "d ago"}` : ""}</p></div>
              <button className="chip" aria-label="Remove" onClick={() => untrack(t.job.id)}>✕</button>
            </div>
            {t.status === "applied" && days !== null && days >= 5 && <span className="chip warn">Time to follow up</span>}
            <div className="row">
              <select className="grow" value={t.status} onChange={(e) => setStatus(t.job.id, e.target.value as TrackStatus)} style={{ padding: 11, borderRadius: 12, border: "1.5px solid var(--line)", background: "#fafbff", fontWeight: 650 }}>
                {STATUS.map((st) => <option key={st}>{st}</option>)}
              </select>
              <a className="btn ghost" href={t.job.applyUrl || t.job.url} target="_blank" rel="noopener noreferrer">Open ↗</a>
            </div>
          </article>
        );
      })}
      <button className="btn plain" onClick={exportCsv}>Export CSV</button>
    </div>
  );
}
