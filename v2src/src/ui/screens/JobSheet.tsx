import { IconTick, IconStar, IconShare, IconBolt, IconClock, IconBriefcase, IconGlobe, IconPin, IconOpen, IconMail } from "../components/Icons";
import { Sheet } from "../components/Sheet";
import { ScoreRing } from "../components/ScoreRing";
import { scamOf, signals } from "../../core/scam";
import { applyTarget } from "../../core/apply";
import { FAMS, famOf } from "../../core/families";
import type { Ranked } from "../../core/types";
import { useState } from "react";
import { FCOL } from "../../core/colors";
import { useStore } from "../../state/store";

const ago = (t: number | null) => { if (!t) return "date n/a"; const d = Math.floor((Date.now() - t) / 864e5); return d <= 0 ? "today" : d === 1 ? "1 day ago" : d + " days ago"; };

const initials = (n: string) => (n.replace(/[^A-Za-z0-9 ]/g, " ").trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("") || "•").toUpperCase();
const cap = (t: string) => t === "unknown" ? "Not stated" : t.charAt(0).toUpperCase() + t.slice(1);
const tidy = (d: string) => d.split("\n").map((l) => l.trim()).filter(Boolean).join("\n");

function Bar({ label, v, tone }: { label: string; v: number; tone?: string }) {
  return (<div className="bar"><div className="bar-h"><span>{label}</span><b>{Math.round(v)}%</b></div><div className={"bar-t " + (tone || "")}><i style={{ width: Math.max(4, Math.min(100, v)) + "%" }} /></div></div>);
}

export function JobSheet({ x, onClose, onApplyMail, onApplySite }: { x: Ranked; onClose: () => void; onApplyMail: (x: Ranked) => void; onApplySite: (x: Ranked) => void }) {
  const { j, m } = x;
  const profile = useStore((s) => s.profile), track = useStore((s) => s.track), track_ = useStore((s) => s.track_), untrack = useStore((s) => s.untrack), showToast = useStore((s) => s.showToast);
  const [more, setMore] = useState(false);
  const mine = new Set(profile.skills);
  const have = [...j.sk].filter((k) => mine.has(k)), miss = [...j.sk].filter((k) => !mine.has(k));
  const cover = j.sk.size ? Math.round((100 * have.length) / j.sk.size) : 0;
  const scam = scamOf(j), sg = signals(j);
  const v: [string, string] = scam.some((a) => a.lvl === "high") ? ["bad", "Skip. This looks like a scam."]
    : m.mismatch ? ["bad", "Not eligible as written (experience or batch)."]
    : cover >= 60 || m.s >= 70 ? ["ok", "Strong fit. Worth applying now."]
    : cover >= 30 || m.s >= 45 ? ["warn", "Stretch. Apply, but tailor your message."]
    : ["", "Weak fit. Apply only if you like the company."];
  const [vt, ...vr] = v[1].split(". ");
  const fk = famOf(j), field = FAMS[fk]?.[0] || "Other";
  const days = j.posted ? Math.max(0, Math.floor((Date.now() - j.posted) / 864e5)) : null;
  const fresh = days === null ? 40 : Math.max(8, 100 - days * 4);
  const saved = !!track[j.id];
  const desc = j.desc ? tidy(j.desc) : "";
  const lim = more ? 3200 : 520;
  const share = async () => {
    const url = applyTarget(j), text = `${j.title} at ${j.company}`;
    try { if (navigator.share) await navigator.share({ title: text, text, url }); else { await navigator.clipboard.writeText(url); showToast("Link copied"); } } catch { /* cancelled */ }
  };
  const mail = j.emails.length > 0, site = j.source.startsWith("HN") && !j.applyUrl ? "View post" : "Apply on website";
  return (
    <Sheet onClose={onClose} label={j.title}>
      <div className="sh-hero" style={{ ["--fc" as any]: FCOL[fk] || "#d9d9d9" }}>
        <div className="sh-av">{initials(j.company)}</div>
        <div className="grow"><h2>{j.title}</h2><p><span>{j.company}</span><i className="pin"><IconPin /></i><span>{j.location || (j.remote ? "Remote" : "Location n/a")}</span></p></div>
        <div className="sh-ring"><ScoreRing score={m.s} size={62} /><small>match</small></div>
      </div>

      <div className="chips sh-tags"><span className="chip fld"><i style={{ background: FCOL[fk] || "#d9d9d9" }} />{field}</span>{x.loose && <span className="chip warn">Stretch</span>}{j.salary && <span className="chip info">{j.salary}</span>}</div>

      <div className="facts">
        <div><span className="ico"><IconBriefcase /></span><small>Type</small><b>{cap(j.type)}</b></div>
        <div><span className="ico"><IconGlobe /></span><small>Work mode</small><b>{cap(j.mode)}</b></div>
        <div><span className="ico"><IconClock /></span><small>Posted</small><b>{ago(j.posted)}</b></div>
      </div>

      <div className={"verdict " + v[0]}>
        <span className="vi">{v[0] === "ok" ? <IconTick /> : v[0] === "bad" ? <IconBolt /> : <IconBolt />}</span>
        <div><b>{vt}.</b><span>{vr.join(". ")}</span></div>
      </div>

      <h3 className="sh-h">Why this score</h3>
      <div className="bars">
        <Bar label="Overall match" v={m.s} tone={m.s >= 70 ? "ok" : m.s >= 45 ? "warn" : "bad"} />
        <Bar label="Skills you have" v={j.sk.size ? cover : 0} tone={cover >= 60 ? "ok" : cover >= 30 ? "warn" : "bad"} />
        <Bar label="Freshness" v={fresh} tone={fresh >= 70 ? "ok" : "warn"} />
      </div>

      <h3 className="sh-h">Skills <em>{have.length} of {j.sk.size || "?"} match</em></h3>
      {j.sk.size ? (
        <div className="chips">{have.map((s) => <span key={s} className="chip ok"><span className="ico"><IconTick /></span>{s}</span>)}{miss.map((s) => <span key={s} className="chip miss">{s}</span>)}</div>
      ) : <p className="mut sm">This posting does not list clear skills. The match comes from the title and field.</p>}
      {miss.length > 0 && have.length > 0 && <p className="xs mut" style={{ marginTop: 8 }}>Dashed ones are not in your profile yet. Add them in Profile if you have them.</p>}

      {(m.flags.length > 0 || scam.length > 0) && (<>
        <h3 className="sh-h">Check before applying</h3>
        <div className="stack" style={{ gap: 6 }}>
          {m.flags.map((f, i) => <div key={i} className={"chip " + (f[0] === "r" ? "bad" : "warn")}>{f[1]}</div>)}
          {scam.map((s, i) => <div key={"s" + i} className={"chip " + (s.lvl === "high" ? "bad" : "warn")} style={{ whiteSpace: "normal" }}>{s.txt}</div>)}
        </div>
      </>)}

      <h3 className="sh-h">Reply chances <em className={"sig " + sg.label}>{sg.label}</em></h3>
      <ul className="sigs">{sg.R.map((r, i) => <li key={i} className={r[0]}><i />{r[1]}</li>)}</ul>

      <h3 className="sh-h">About the role</h3>
      {desc ? (<>
        <p className={"about" + (more ? " open" : "")}>{desc.slice(0, lim) + (desc.length > lim ? "…" : "")}</p>
        {desc.length > 520 && <button className="more" onClick={() => setMore(!more)}>{more ? "Show less" : "Read more"}</button>}
      </>) : <p className="mut sm">No description from this source. Open the posting to read more.</p>}

      <div className="sticky actbar">
        <div className="row">
          <button className="btn cta grow" onClick={() => (mail ? onApplyMail(x) : onApplySite(x))}>
            <span className="ico">{mail ? <IconMail /> : <IconOpen />}</span>{mail ? "Apply by email" : site}
          </button>
          <button className={"sq" + (saved ? " on" : "")} aria-label={saved ? "Remove from saved" : "Save"} aria-pressed={saved} onClick={() => { if (saved) { untrack(j.id); showToast("Removed"); } else { track_(j, "saved"); showToast("Saved"); } }}><span className="ico"><IconStar /></span></button>
          <button className="sq" aria-label="Share" onClick={share}><span className="ico"><IconShare /></span></button>
        </div>
        <div className="row alt">
          {mail && <button className="lnk" onClick={() => onApplySite(x)}>or {site.toLowerCase()}</button>}
          <a className="lnk mut" href={applyTarget(j)} target="_blank" rel="noopener noreferrer">via {j.source.split("·")[0].trim()}</a>
        </div>
      </div>
    </Sheet>
  );
}
