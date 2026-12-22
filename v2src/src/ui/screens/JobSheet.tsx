import { IconTick, IconStar } from "../components/Icons";
import { Sheet } from "../components/Sheet";
import { ScoreRing } from "../components/ScoreRing";
import { scamOf, signals } from "../../core/scam";
import { applyTarget } from "../../core/apply";
import { FAMS, famOf } from "../../core/families";
import type { Ranked } from "../../core/types";
import { useStore } from "../../state/store";

const ago = (t: number | null) => { if (!t) return "date n/a"; const d = Math.floor((Date.now() - t) / 864e5); return d <= 0 ? "today" : d === 1 ? "1 day ago" : d + " days ago"; };

export function JobSheet({ x, onClose, onApplyMail, onApplySite }: { x: Ranked; onClose: () => void; onApplyMail: (x: Ranked) => void; onApplySite: (x: Ranked) => void }) {
  const { j, m } = x;
  const profile = useStore((s) => s.profile), track_ = useStore((s) => s.track_), showToast = useStore((s) => s.showToast);
  const mine = new Set(profile.skills);
  const have = [...j.sk].filter((k) => mine.has(k)), miss = [...j.sk].filter((k) => !mine.has(k));
  const cover = j.sk.size ? Math.round((100 * have.length) / j.sk.size) : 0;
  const scam = scamOf(j), sg = signals(j);
  const verdict = scam.some((a) => a.lvl === "high") ? ["bad", "Skip. This looks like a scam."]
    : m.mismatch ? ["bad", "Not eligible as written (experience or batch)."]
    : cover >= 60 || m.s >= 70 ? ["ok", "Strong fit. Worth applying now."]
    : cover >= 30 || m.s >= 45 ? ["warn", "Stretch. Apply, but tailor your message."]
    : ["", "Weak fit. Apply only if you like the company."];
  const field = FAMS[famOf(j)]?.[0] || "Other";
  return (
    <Sheet onClose={onClose} label={j.title}>
      <div className="row" style={{ alignItems: "flex-start", gap: 14 }}>
        <div className="grow"><h2 style={{ fontSize: 21, lineHeight: 1.2 }}>{j.title}</h2><p className="mut sm" style={{ marginTop: 4 }}>{j.company} · {j.location || (j.remote ? "Remote" : "Location n/a")}</p></div>
        <ScoreRing score={m.s} size={56} />
      </div>
      <div className="chips" style={{ margin: "12px 0" }}>
        <span className="chip">{field}</span>
        <span className="chip">{j.type === "unknown" ? "type n/a" : j.type}</span>
        <span className="chip">{j.mode === "unknown" ? "mode n/a" : j.mode}</span>
        <span className="chip">{ago(j.posted)}</span>
        {j.salary && <span className="chip info">{j.salary}</span>}
        {x.loose && <span className="chip warn">Stretch</span>}
      </div>
      <div className={"card"} style={{ background: verdict[0] === "ok" ? "var(--ok-soft)" : verdict[0] === "warn" ? "var(--warn-soft)" : verdict[0] === "bad" ? "var(--bad-soft)" : "#f3f4fb", boxShadow: "none", fontWeight: 700 }}>{verdict[1]}</div>

      <h3 style={{ fontSize: 15, margin: "18px 0 8px" }}>Skills ({have.length} of {j.sk.size || "?"} match)</h3>
      {j.sk.size ? (
        <div className="chips">{have.map((s) => <span key={s} className="chip ok"><span className="ico"><IconTick /></span>{s}</span>)}{miss.map((s) => <span key={s} className="chip">+ {s}</span>)}</div>
      ) : <p className="mut sm">This posting does not list clear skills. The match comes from the title and field.</p>}

      {(m.flags.length > 0 || scam.length > 0) && (<>
        <h3 style={{ fontSize: 15, margin: "18px 0 8px" }}>Check before applying</h3>
        <div className="stack" style={{ gap: 6 }}>
          {m.flags.map((f, i) => <div key={i} className={"chip " + (f[0] === "r" ? "bad" : "warn")}>{f[1]}</div>)}
          {scam.map((s, i) => <div key={"s" + i} className={"chip " + (s.lvl === "high" ? "bad" : "warn")} style={{ whiteSpace: "normal" }}>{s.txt}</div>)}
        </div>
      </>)}

      <h3 style={{ fontSize: 15, margin: "18px 0 8px" }}>Reply signals: {sg.label}</h3>
      <div className="stack" style={{ gap: 6 }}>{sg.R.map((r, i) => <p key={i} className="sm" style={{ color: r[0] === "ok" ? "var(--ok)" : r[0] === "r" ? "var(--bad)" : "var(--warn)" }}>• {r[1]}</p>)}</div>

      <h3 style={{ fontSize: 15, margin: "18px 0 8px" }}>About the role</h3>
      <p className="sm" style={{ whiteSpace: "pre-wrap", color: "var(--ink-2)", maxHeight: 220, overflow: "auto" }}>{j.desc ? j.desc.slice(0, 1400) + (j.desc.length > 1400 ? "…" : "") : "No description from this source. Open the posting to read more."}</p>

      <div className="sticky stack" style={{ gap: 8 }}>
        {j.emails.length > 0 && <button className="btn block" onClick={() => onApplyMail(x)}>Apply by email</button>}
        <div className="row">
          <button className={"btn block " + (j.emails.length ? "plain" : "")} onClick={() => onApplySite(x)}>{j.source.startsWith("HN") && !j.applyUrl ? "View post" : "Apply on website"}</button>
          <button className="btn ghost block" style={{ width: "auto", flex: "0 0 auto" }} onClick={() => { track_(j, "saved"); showToast("Saved ★"); }}><span className="ico"><IconStar /></span>Save</button>
        </div>
        <a className="xs mut center" href={applyTarget(j)} target="_blank" rel="noopener noreferrer">{j.source.split("·")[0]}</a>
      </div>
    </Sheet>
  );
}
