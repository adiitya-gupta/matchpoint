import { useEffect, useMemo, useRef, useState } from "react";
import { useStore } from "../../state/store";
import { useHidden, useRanked } from "../../state/useRanked";
import { applyTarget } from "../../core/apply";
import type { Ranked } from "../../core/types";
import { Deck, type Dir } from "./Deck";
import { JobSheet } from "./JobSheet";
import { ApplySheet } from "./ApplySheet";
import { FilterSheet } from "./FilterSheet";
import { SwipeTip } from "./SwipeTip";
import { ScoreRing } from "../components/ScoreRing";
import { Pip } from "../components/Pip";
import { IconFilter, IconUndo, IconMail, IconLink, IconCards, IconList, IconTick, IconStar } from "../components/Icons";
import { FAMS, famOf } from "../../core/families";
import { FCOL } from "../../core/colors";

const LV: Record<string, string> = { intern: "Intern", entry: "Fresher", mid: "Mid", senior: "Senior" };

function JobCard({ x, onOpen, onMail, onSite, onSave }: { x: Ranked; onOpen: () => void; onMail: () => void; onSite: () => void; onSave: () => void }) {
  const { j, m } = x;
  const fk = famOf(j), ini = (j.company.replace(/[^A-Za-z0-9 ]/g, " ").trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("") || "•").toUpperCase();
  const d = j.posted ? Math.max(0, Math.floor((Date.now() - j.posted) / 864e5)) : null;
  const hits = m.hit.slice(0, 3), more = m.hit.length - hits.length;
  const mail = j.emails.length > 0;
  return (
    <article className="card jcard lc" onClick={onOpen}>
      <div className="lc-top">
        <div className="lc-av" style={{ ["--fc" as any]: FCOL[fk] || "#d9d9d9" }}>{ini}</div>
        <div className="grow">
          <h3>{j.title}</h3>
          <p>{x.loose ? <span className="chip warn" style={{ marginRight: 6 }}>Stretch</span> : null}<b>{j.company}</b><i>·</i>{j.location || (j.remote ? "Remote" : "Location n/a")}</p>
        </div>
        <ScoreRing score={m.s} size={44} />
      </div>
      <div className="lc-meta">
        {j.type !== "unknown" && <span>{j.type}</span>}
        <span className={mail ? "mail" : "web"}>{mail ? <IconMail /> : <IconLink />}{mail ? "Email" : "Website"}</span>
        {d !== null && <span>{d <= 0 ? "today" : d + "d ago"}</span>}
        <span className="src">{j.source.split("·")[0].trim()}</span>
      </div>
      {hits.length > 0 && <div className="chips">{hits.map((k) => <span key={k} className="chip ok"><span className="ico"><IconTick /></span>{k}</span>)}{more > 0 && <span className="chip">+{more}</span>}</div>}
      <div className="lc-acts" onClick={(e) => e.stopPropagation()}>
        <button className="btn" onClick={mail ? onMail : onSite}>{mail ? "Apply by email" : j.source.startsWith("HN") && !j.applyUrl ? "View post" : "Apply"}</button>
        {mail && <button className="btn plain" onClick={onSite}>Website</button>}
        <button className="lc-save" aria-label="Save" onClick={onSave}><span className="ico"><IconStar /></span></button>
      </div>
    </article>
  );
}

export function Matches() {
  const { ranked, all, counts, ctx } = useRanked();
  const hidden = useHidden(all, ctx);
  const s = useStore();
  const [mode, setMode] = useState<"swipe" | "list">("swipe");
  const [seen, setSeen] = useState<string[]>([]);
  const [hist, setHist] = useState<{ id: string; dir: Dir }[]>([]);
  const [detail, setDetail] = useState<Ranked | null>(null);
  const [mail, setMail] = useState<Ranked | null>(null);
  const [filters, setFilters] = useState(false);
  const [shown, setShown] = useState(20);
  const sentinel = useRef<HTMLDivElement>(null);
  const via = s.prefs.via;

  const visible = useMemo(() => ranked.filter((x) => via === "all" || (via === "email" ? x.j.emails.length > 0 : x.j.emails.length === 0)), [ranked, via]);
  const deckItems = useMemo(() => visible.filter((x) => !seen.includes(x.j.id) && !s.skip[x.j.id] && !s.track[x.j.id]), [visible, seen, s.skip, s.track]);
  useEffect(() => { setShown(20); }, [visible.length, via]);
  useEffect(() => {
    const el = sentinel.current; if (!el || mode !== "list") return;
    const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) setShown((n) => n + 20); }, { rootMargin: "400px" });
    io.observe(el); return () => io.disconnect();
  }, [mode, visible.length, shown]);

  const openSite = (x: Ranked) => { window.open(applyTarget(x.j), "_blank", "noopener"); s.track_(x.j, "applied"); s.showToast("Applied. Logged in Applied.", () => s.untrack(x.j.id)); };
  const onSwipe = (dir: Dir, x: Ranked) => {
    setSeen((a) => [...a, x.j.id]); setHist((h) => [...h, { id: x.j.id, dir }]);
    if (dir === "left") { s.skipJob(x.j.id); s.showToast("Skipped", undo); }
    else if (dir === "up") { s.track_(x.j, "saved"); s.showToast("Saved ★", undo); }
    else if (x.j.emails.length) setMail(x);
    else openSite(x);
  };
  const undo = () => {
    setHist((h) => {
      const last = h[h.length - 1]; if (!last) return h;
      setSeen((a) => a.filter((i) => i !== last.id));
      if (last.dir === "left") s.skipJob(last.id, false); else s.untrack(last.id);
      return h.slice(0, -1);
    });
  };
  const bits = [s.prefs.levels.map((l) => LV[l]).join(" + "), s.prefs.locs.split(",").filter(Boolean).slice(0, 2).join(", ").trim() || "Everywhere", s.prefs.posted ? `last ${s.prefs.posted} days` : "any date"];
  if (s.prefs.fieldOnly && s.profile.roles.length) bits.push(s.profile.roles.map((r) => FAMS[r]?.[0].split("/")[0].trim()).join(" + "));
  const hiddenTotal = Object.values(hidden).reduce((a, b) => a + b, 0);
  const hiddenTop = Object.entries(hidden).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => `${k} ${v}`).join(" · ");
  const showAll = () => s.setPrefs({ levels: ["intern", "entry", "mid"], posted: 90, minScore: 0, hideMismatch: false, fieldOnly: false });

  if (!s.profile.skills.length && !s.profile.roles.length)
    return (<div className="card empty screen"><Pip mood="think" size={96} /><h2>Add your CV first</h2><p>MatchPoint reads your skills and finds jobs in your field.</p><button className="btn" onClick={() => s.setTab("profile")}>Add CV</button></div>);

  return (
    <div className="stack screen">
      <div className="utabs" role="tablist">
        {([["all", "All", counts.all], ["email", "Email", counts.email], ["site", "Website", counts.site]] as const).map(([k, l, n]) => (
          <button key={k} className={via === k ? "on" : ""} onClick={() => s.setPrefs({ via: k }, false)}>{k === "email" && <span className="ico"><IconMail /></span>}{k === "site" && <span className="ico"><IconLink /></span>}{l}<em>{n}</em></button>
        ))}
      </div>
      <div className="row">
        <div className="seg mini grow"><button className={mode === "swipe" ? "on" : ""} onClick={() => setMode("swipe")}><span className="ico"><IconCards /></span>Swipe</button><button className={mode === "list" ? "on" : ""} onClick={() => setMode("list")}><span className="ico"><IconList /></span>List</button></div>
        <button className="btn plain fbtn" onClick={() => setFilters(true)} aria-label="Filters"><span className="ico"><IconFilter /></span>Filters</button>
        {hist.length > 0 && mode === "swipe" && <button className="btn plain fbtn" onClick={undo} aria-label="Undo"><span className="ico"><IconUndo /></span></button>}
      </div>
      <p className="fline"><span>{bits.join(" · ")}</span><button onClick={() => setFilters(true)}>Edit</button><button onClick={() => s.setPrefs({ levels: ["intern", "entry", "mid", "senior"], locs: "", posted: 0, minScore: 0, hideMismatch: false, fieldOnly: false })}>Reset</button></p>

      {s.loading && !s.jobs.length ? <><div className="skel" /><div className="skel" /></> : mode === "swipe" ? (
        deckItems.length ? <Deck items={deckItems} onSwipe={onSwipe} onOpen={setDetail} /> :
        <div className="card empty"><Pip mood={visible.length ? "cheer" : "think"} size={92} /><h2>{visible.length ? "You reached the end of the deck" : "No jobs match these filters"}</h2><p>{visible.length ? "Change filters or check back after the next job update." : "Loosen a filter, or tap Show more jobs below."}</p></div>
      ) : (
        <div className="stack">
          {visible.slice(0, shown).map((x) => <JobCard key={x.j.id} x={x} onOpen={() => setDetail(x)} onMail={() => setMail(x)} onSite={() => openSite(x)} onSave={() => { s.track_(x.j, "saved"); s.showToast("Saved ★"); }} />)}
          {shown < visible.length && <div ref={sentinel} className="center mut sm" style={{ padding: 16 }}>Loading more…</div>}
          {!visible.length && <div className="card empty"><Pip mood="think" size={84} /><h3>No matches yet</h3><p>Try a longer posting window or lower the minimum match.</p></div>}
        </div>
      )}

      {hiddenTotal > 0 && (
        <div className="morebar"><b>{hiddenTotal} more jobs are hidden by your filters</b><small>{hiddenTop}</small><button className="btn" onClick={showAll}>Show more jobs</button></div>
      )}

      {detail && <JobSheet x={detail} onClose={() => setDetail(null)} onApplyMail={(x) => { setDetail(null); setMail(x); }} onApplySite={(x) => { setDetail(null); openSite(x); setSeen((a) => [...a, x.j.id]); }} />}
      {mail && <ApplySheet x={mail} onClose={() => setMail(null)} />}
      {filters && <FilterSheet count={visible.length} onClose={() => setFilters(false)} />}
      {mode === "swipe" && deckItems.length > 0 && !s.swipeTip && s.onboarded && <SwipeTip />}
    </div>
  );
}
