import { useEffect, useState } from "react";
import { Sheet } from "../components/Sheet";
import { useStore } from "../../state/store";
import { FCOL } from "../../core/colors";
import { IconShield } from "../components/Icons";
import { FAMS } from "../../core/families";
import { CvPicker } from "./CvPicker";
import { Pip } from "../components/Pip";
import { authAvailable, signInEmail, signInGoogle, signOutUser, type AuthUser } from "../../auth/firebase";

function Account({ user }: { user: AuthUser | null }) {
  const [avail, setAvail] = useState<boolean | null>(null), [email, setEmail] = useState(""), [pw, setPw] = useState(""), [create, setCreate] = useState(false), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  useEffect(() => { authAvailable().then(setAvail); }, []);
  const run = async (f: () => Promise<void>) => { setBusy(true); setErr(""); try { await f(); } catch (e: any) { setErr((e?.code || e?.message || "Sign in failed").replace("auth/", "").replace(/-/g, " ")); } finally { setBusy(false); } };
  if (user) return (<div className="card stack"><div className="row"><span className="avatar" style={{ margin: 0 }}>{(user.name || user.email || "?")[0].toUpperCase()}</span><div className="grow"><b>{user.name || "Signed in"}</b><p className="sm mut">{user.email}</p></div></div><p className="sm" style={{ color: "var(--ok)" }}>✓ Your profile and applications sync across your devices.</p><button className="btn plain" onClick={() => run(signOutUser)}>Sign out</button></div>);
  return (
    <div className="card stack">
      <div><b>Sync across devices</b><p className="sm mut" style={{ marginTop: 2 }}>You are using MatchPoint as a guest. Your data stays on this phone.</p></div>
      {avail && (<>
        <button className="btn plain" disabled={busy} onClick={() => run(signInGoogle)}>Continue with Google</button>
        <label className="field">Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>
        <label className="field">Password<input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete={create ? "new-password" : "current-password"} /></label>
        {err && <p className="chip bad" style={{ whiteSpace: "normal" }}>{err}</p>}
        <button className="btn" disabled={busy || !email || pw.length < 6} onClick={() => run(() => signInEmail(email, pw, create))}>{create ? "Create account" : "Sign in"}</button>
        <button className="sm" style={{ color: "var(--pri)", fontWeight: 700 }} onClick={() => setCreate(!create)}>{create ? "I already have an account" : "New here? Create an account"}</button>
      </>)}
    </div>
  );
}

function PrivacySheet({ onClose }: { onClose: () => void }) {
  return (
    <Sheet onClose={onClose} label="Privacy">
      <div className="priv">
        <h2>Privacy</h2>
        <p className="mut sm">Last updated 23 December 2026</p>
        <p>MatchPoint runs in your browser. Your CV is read on your phone and is never uploaded. The developer cannot see your CV, saved jobs or applications.</p>
        <h3>Stays on your device</h3>
        <ul><li>Your CV text and the profile read from it.</li><li>Your filters, saved jobs, tracker and alerts.</li><li>The last job list, so the app opens fast and offline.</li></ul>
        <p>Clearing site data or uninstalling the app removes all of it.</p>
        <h3>Services the app contacts</h3>
        <ul><li><b>MatchPoint job list</b> (GitHub Pages) to load jobs. It sees your IP address.</li><li><b>Public job feeds</b> only as a fallback if the list cannot load.</li><li><b>Firebase</b> only if you sign in, to sync across devices. Sign in is not available yet.</li></ul>
        <h3>Applying</h3>
        <p>Apply opens your own email app or Gmail with a ready message, or the company page. Nothing is sent until you press Send. MatchPoint does not read your mailbox.</p>
        <h3>Tracking</h3>
        <p>No ads and no analytics.</p>
        <h3>Job postings</h3>
        <p>Listings come from third parties and can be wrong or fraudulent. Check an employer before sharing personal details or paying anyone.</p>
        <p className="xs mut">Questions: adityaofficial9918@gmail.com</p>
      </div>
    </Sheet>
  );
}

export function Profile({ user }: { user: AuthUser | null }) {
  const [priv, setPriv] = useState(false);
  const p = useStore((s) => s.profile), set = useStore((s) => s.setProfile), prefs = useStore((s) => s.prefs), setPrefs = useStore((s) => s.setPrefs);
  const reset = () => { if (confirm("Restart setup? Your applications stay.")) useStore.setState({ onboarded: false }); };
  const toggleRole = (k: string) => set({ roles: p.roles.includes(k) ? p.roles.filter((x) => x !== k) : [...p.roles, k].slice(-3), pinned: true });
  const has = p.skills.length > 0;
  const done = Math.round([has, p.roles.length > 0, !!p.name, !!p.email, !!p.phone, !!p.linkedin || !!p.github].filter(Boolean).length / 6 * 100);
  return (
    <div className="stack screen">
      <div className="card prof-hero">
        <span className="prof-av">{(p.name || user?.name || "M")[0].toUpperCase()}</span>
        <div className="grow"><h2>{p.name || user?.name || "Your profile"}</h2><p className="sm mut">{[p.degree, has ? `${p.skills.length} skills` : ""].filter(Boolean).join(" · ") || "Add your CV to get started"}</p></div>
        <div className="meter" title="Profile strength"><b>{done}%</b><i style={{ ["--w" as any]: done + "%" }} /></div>
      </div>
      <div className="card stack">
        <div className="row"><Pip mood={has ? "happy" : "think"} size={56} /><p className="sm grow">{has ? "CV read. Check the details below, then see your matches." : "Drop your CV and I will find roles in your field."}</p></div>
        <CvPicker />
      </div>
      {has && (<>
        <div className="card stack">
          <h3>Your fields</h3><p className="sm mut">Pick up to 3. Matches come from these and your skills.</p>
          <div className="chips">{Object.entries(FAMS).map(([k, v]) => <button key={k} className={"toggle " + (p.roles.includes(k) ? "on" : "")} onClick={() => toggleRole(k)}><i className="fdot" style={{ background: FCOL[k] }} />{v[0]}</button>)}</div>
        </div>
        <div className="card stack">
          <h3>Skills found ({p.skills.length})</h3>
          <div className="chips">{p.skills.map((s) => <span key={s} className="chip info">{s}</span>)}</div>
        </div>
      </>)}
      <div className="card stack">
        <h3>Your details</h3>
        {([["name", "Name"], ["email", "Email"], ["phone", "Phone"], ["degree", "Degree"], ["github", "GitHub"], ["linkedin", "LinkedIn"]] as const).map(([k, l]) => (
          <label key={k} className="field">{l}<input value={(p as any)[k] || ""} onChange={(e) => set({ [k]: e.target.value } as any)} /></label>
        ))}
        <label className="field">Years of experience<input type="number" min={0} max={30} value={p.expYears} onChange={(e) => set({ expYears: +e.target.value || 0 })} /></label>
        <p className="xs mut priv"><span className="ico"><IconShield /></span>Used only to write your application emails. Never sent anywhere else.</p>
      </div>
      <Account user={user} />
      <div className="row"><button className="btn plain grow" onClick={reset}>Restart setup</button><button className="btn plain grow" onClick={() => setPrefs({ q: "" }, false)}>Clear search</button></div>
      <p className="xs mut center">MatchPoint v2 · build {__BUILD__} IST · <button className="lnk" onClick={() => setPriv(true)}>Privacy</button></p>
      {priv && <PrivacySheet onClose={() => setPriv(false)} />}
    </div>
  );
}
