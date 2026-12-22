import { FCOL } from "../../core/colors";
import { IconDoc, IconTarget, IconMail, IconBack, IconX } from "../components/Icons";
import { useState } from "react";
import { useStore } from "../../state/store";
import { CAREER } from "../../core/prefs";
import { EMO, FAMS } from "../../core/families";
import { Pip } from "../components/Pip";
import { CvPicker } from "./CvPicker";
import type { JobType, Level } from "../../core/types";

const STEPS = 5;
export function Onboarding({ onSignIn }: { onSignIn?: () => void }) {
  const s = useStore();
  const [step, setStep] = useState(0), [fields, setFields] = useState<string[]>(s.profile.roles), [career, setCareer] = useState("fresher"), [types, setTypes] = useState<JobType[]>(["internship", "full-time"]), [loc, setLoc] = useState("");
  const stage = CAREER.find((c) => c.id === career)!;
  const finish = () => {
    s.setProfile({ expYears: stage.years, roles: fields.length ? fields : s.profile.roles, pinned: fields.length > 0 });
    const locs = loc.trim() ? loc.trim() + ", Remote" : "India, Remote";
    s.setPrefs({ levels: stage.levels as Level[], types: types.length ? types : ["internship", "full-time", "part-time", "contract"], locs, country: /india|delhi|mumbai|bengal|pune|hyderabad|chennai|noida|gurug/i.test(locs) || !loc.trim() ? "India" : "" }, false);
    s.completeOnboarding(); s.setTab("matches");
  };
  const next = () => (step === STEPS - 1 ? finish() : setStep(step + 1));
  const tog = <T,>(a: T[], v: T, max = 99) => (a.includes(v) ? a.filter((x) => x !== v) : [...a, v].slice(-max));
  return (
    <div className="onb">
      <div className="onbtop">
        {step > 0 ? <button className="iconbtn" onClick={() => setStep(step - 1)} aria-label="Back"><span className="ico"><IconBack /></span></button> : <span style={{ width: 40 }} />}
        <div className="bars">{Array.from({ length: STEPS }, (_, i) => <i key={i} className={i <= step ? "on" : ""} />)}</div>
        <button className="iconbtn" onClick={() => { s.completeOnboarding(); }} aria-label="Skip setup"><span className="ico"><IconX /></span></button>
      </div>
      <div className="onbbody" key={step}>
        {step === 0 && (<div className="center stack" style={{ justifyItems: "center", paddingTop: 20 }}>
          <Pip mood="cheer" size={112} /><h1 style={{ fontSize: 32, lineHeight: 1.1 }}>Your next role is already boarding.</h1>
          <p className="mut" style={{ maxWidth: 320 }}>Tell me a little about you. I match real openings to your CV and keep only the ones you can apply to.</p>
          <div className="perks">
            <div><span className="ico"><IconDoc /></span><b>Reads your CV on your phone</b><small>Nothing is uploaded</small></div>
            <div><span className="ico"><IconTarget /></span><b>Ranks jobs by real fit</b><small>With the reason for every score</small></div>
            <div><span className="ico"><IconMail /></span><b>Apply in one tap</b><small>Ready mail or the company page</small></div>
          </div>
        </div>)}
        {step === 1 && (<div className="stack"><h2 className="onbh">What field are you in?</h2><p className="mut sm">Pick up to 3. I use this together with your CV.</p>
          <div className="chips">{Object.entries(FAMS).map(([k, v]) => <button key={k} className={"toggle lg " + (fields.includes(k) ? "on" : "")} onClick={() => setFields(tog(fields, k, 3))}><i className="fdot" style={{ background: FCOL[k] }} />{v[0]}</button>)}</div></div>)}
        {step === 2 && (<div className="stack"><h2 className="onbh">Where are you in your career?</h2>
          {CAREER.map((c) => <button key={c.id} className={"ocard " + (career === c.id ? "on" : "")} onClick={() => setCareer(c.id)}><b>{c.title}</b><span>{c.sub}</span></button>)}</div>)}
        {step === 3 && (<div className="stack"><h2 className="onbh">What are you looking for?</h2>
          <div className="chips">{(["internship", "full-time", "part-time", "contract"] as JobType[]).map((t) => <button key={t} className={"toggle lg " + (types.includes(t) ? "on" : "")} onClick={() => setTypes(tog(types, t))}>{t}</button>)}</div>
          <label className="field" style={{ marginTop: 10 }}>City or area (optional)<input value={loc} onChange={(e) => setLoc(e.target.value)} placeholder="Delhi, Noida, Bengaluru" /></label>
          <p className="xs mut">Remote jobs open to India are always included.</p></div>)}
        {step === 4 && (<div className="stack"><h2 className="onbh">{s.profile.skills.length ? "Here is what I found" : "Add your CV"}</h2>
          {s.profile.skills.length > 0 ? (<><p className="mut sm">{s.profile.skills.length} skills read from {s.profile.cvName}.</p><div className="chips">{s.profile.skills.slice(0, 18).map((k) => <span key={k} className="chip info">{k}</span>)}</div>
            {s.profile.roles.length > 0 && <p className="sm">Field: <b>{s.profile.roles.map((r) => FAMS[r]?.[0]).join(", ")}</b></p>}<CvPicker compact /></>) : <CvPicker />}
        </div>)}
      </div>
      <div className="onbfoot">
        <button className="btn block" onClick={next} disabled={step === 1 && false}>{step === 0 ? "Get started" : step === STEPS - 1 ? (s.profile.skills.length ? "Show my matches" : "Skip for now") : "Continue"}</button>
        {step === 0 && onSignIn && <button className="sm" style={{ color: "var(--pri)", fontWeight: 700, padding: 10 }} onClick={onSignIn}>I already have an account</button>}
      </div>
    </div>
  );
}
