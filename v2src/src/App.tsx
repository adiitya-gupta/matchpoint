import { useCallback, useEffect, useMemo, useState } from "react";
import { useStore, type Tab } from "./state/store";
import { loadJobs } from "./state/jobs";
import { useRanked } from "./state/useRanked";
import { buildNotifications } from "./core/notify";
import { TabBar } from "./ui/components/TabBar";
import { Toast } from "./ui/components/Toast";
import { Matches } from "./ui/screens/Matches";
import { Tracker } from "./ui/screens/Tracker";
import { Alerts } from "./ui/screens/Alerts";
import { Profile } from "./ui/screens/Profile";
import { Onboarding } from "./ui/screens/Onboarding";
import { watchAuth, startSync, type AuthUser } from "./auth/firebase";
import { IconStar } from "./ui/components/Icons";

const TITLES: Record<Tab, string> = { matches: "Matches", applied: "Applied", alerts: "Alerts", profile: "Profile" };

export default function App() {
  const s = useStore();
  const { ranked } = useRanked();
  const [user, setUser] = useState<AuthUser | null>(null);

  const refresh = useCallback(async () => {
    const st = useStore.getState(); st.setLoading(true);
    try { const r = await loadJobs(); st.setJobs(r.jobs, r.at); st.setLoading(false); }
    catch (e: any) { st.setLoading(false, e?.message || "Could not load jobs"); }
  }, []);
  useEffect(() => { refresh(); }, [refresh]);

  useEffect(() => {
    let stop: (() => void) | undefined, unsub: (() => void) | undefined;
    watchAuth(async (u) => { setUser(u); stop?.(); stop = undefined; if (u) stop = await startSync(u.uid); }).then((f) => (unsub = f));
    return () => { stop?.(); unsub?.(); };
  }, []);

  // Build notifications once jobs are ranked, then show a system banner for new ones if allowed.
  useEffect(() => {
    if (!s.jobs.length || !s.onboarded) return;
    const n = buildNotifications({ ranked, track: s.track, lastVisit: s.lastVisit, now: Date.now(), jobsGeneratedAt: s.jobsAt, hasCv: s.profile.skills.length > 0 });
    const have = new Set(useStore.getState().notifs.map((x) => x.id));
    const fresh = n.filter((x) => !have.has(x.id));
    if (fresh.length) {
      s.addNotifs(fresh);
      if ("Notification" in window && Notification.permission === "granted") fresh.slice(0, 2).forEach((x) => { try { new Notification(x.title, { body: x.body, icon: "icon-192.png" }); } catch { /* ignore */ } });
    }
  }, [s.jobs.length, s.onboarded, ranked.length]); // eslint-disable-line
  useEffect(() => { const t = setTimeout(() => useStore.getState().touchVisit(), 15000); return () => clearTimeout(t); }, []);

  const unread = s.notifs.filter((n) => !n.read).length;
  const counts = useMemo(() => ({ matches: ranked.length, alerts: unread, applied: Object.values(s.track).filter((t) => t.status !== "saved").length }), [ranked.length, unread, s.track]);

  if (!s.onboarded) return <><Onboarding /><Toast /></>;
  return (
    <div className="app">
      <header className="topbar"><span className="logo"><span style={{ width: 22, height: 22, color: "#fff" }} className="ico"><IconStar /></span></span><h1>{TITLES[s.tab]}</h1>
        <button className="avatar" onClick={() => s.setTab("profile")} aria-label="Profile">{(s.profile.name || user?.name || "M")[0].toUpperCase()}</button></header>
      {s.loadError && !s.jobs.length && <div className="card stack" style={{ marginBottom: 12 }}><b>Jobs could not load</b><p className="sm mut">{s.loadError}</p><button className="btn" onClick={refresh}>Try again</button></div>}
      <main key={s.tab}>
        {s.tab === "matches" && <Matches />}
        {s.tab === "applied" && <Tracker />}
        {s.tab === "alerts" && <Alerts />}
        {s.tab === "profile" && <Profile user={user} />}
      </main>
      <TabBar counts={counts} />
      <Toast />
    </div>
  );
}
