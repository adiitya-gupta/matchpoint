import { useState } from "react";
import { useStore } from "../../state/store";
import { trackerCsv } from "../../core/csv";
import { Pip } from "../components/Pip";
import { IconOpen, IconX, IconTick, IconStar } from "../components/Icons";
import type { TrackStatus } from "../../core/types";

const FLOW: TrackStatus[] = ["saved", "applied", "interview", "offer"];
const LABEL: Record<TrackStatus, string> = { saved: "Saved", applied: "Applied", interview: "Interview", offer: "Offer", rejected: "Rejected" };
const mono = (s: string) => (s.match(/[A-Za-z0-9]/g) || ["?"]).slice(0, 2).join("").toUpperCase();

export function Tracker() {
  const track = useStore((s) => s.track), setStatus = useStore((s) => s.setStatus), untrack = useStore((s) => s.untrack), setTab = useStore((s) => s.setTab);
  const [f, setF] = useState<TrackStatus | "all">("all");
  const items = Object.values(track).sort((a, b) => (b.date || 0) - (a.date || 0));
  const n = (st: TrackStatus) => items.filter((i) => i.status === st).length;
  const list = f === "all" ? items : items.filter((i) => i.status === f);
  const exportCsv = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([trackerCsv(track)], { type: "text/csv" })); a.download = "matchpoint-applications.csv"; a.click(); };
  if (!items.length) return (<div className="card empty screen"><Pip mood="sleep" size={96} /><h2>Nothing here yet</h2><p>Jobs you apply to or save show up here, so you can follow up on time.</p><button className="btn" onClick={() => setTab("matches")}>Find jobs</button></div>);
  return (
    <div className="stack screen">
      <div className="pipe">
        {FLOW.map((st) => (
          <button key={st} className={"pstat " + st + (f === st ? " on" : "")} onClick={() => setF(f === st ? "all" : st)}>
            <b>{n(st)}</b><span>{LABEL[st]}</span>
          </button>
        ))}
      </div>
      {n("rejected") > 0 && <button className={"chip bad rejchip" + (f === "rejected" ? " on" : "")} onClick={() => setF(f === "rejected" ? "all" : "rejected")}>Rejected {n("rejected")}</button>}
      {list.map((t) => {
        const days = t.date ? Math.floor((Date.now() - t.date) / 864e5) : null;
        const at = FLOW.indexOf(t.status);
        return (
          <article key={t.job.id} className={"card trk " + t.status}>
            <div className="trk-h">
              <span className="trk-av">{mono(t.job.company)}</span>
              <div className="grow"><h3>{t.job.title}</h3><p className="sm mut">{t.job.company}{t.job.location ? " · " + t.job.location : ""}{days !== null ? ` · ${t.status === "saved" ? "saved" : "updated"} ${days === 0 ? "today" : days + "d ago"}` : ""}</p></div>
              <button className="iconbtn sm" aria-label="Remove" onClick={() => untrack(t.job.id)}><span className="ico"><IconX /></span></button>
            </div>
            {t.status === "applied" && days !== null && days >= 5 && <span className="chip warn">Time to follow up</span>}
            <div className="steps2" role="group" aria-label="Stage">
              {FLOW.map((st, i) => (
                <button key={st} className={"stp" + (t.status !== "rejected" && i <= at ? " done" : "") + (t.status === st ? " now" : "")} onClick={() => setStatus(t.job.id, st)}>
                  <i>{t.status !== "rejected" && i < at ? <span className="ico"><IconTick /></span> : i + 1}</i><span>{LABEL[st]}</span>
                </button>
              ))}
            </div>
            <div className="trk-f">
              <button className={"chip " + (t.status === "rejected" ? "bad" : "")} onClick={() => setStatus(t.job.id, t.status === "rejected" ? "applied" : "rejected")}>{t.status === "rejected" ? "Rejected. Undo" : "Mark rejected"}</button>
              <a className="btn ghost sm" href={t.job.applyUrl || t.job.url} target="_blank" rel="noopener noreferrer">View posting<span className="ico"><IconOpen /></span></a>
            </div>
          </article>
        );
      })}
      <button className="btn plain" onClick={exportCsv}>Export as CSV</button>
    </div>
  );
}
