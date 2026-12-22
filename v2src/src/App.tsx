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

const TITLES: Record<Tab, string> = { matches: "Matches", applied: "Applied", alerts: "Alerts", profile: "Profile" };

export default function App() {
  const s = useStore();
  const { ranked } = useRanked();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [compact, setCompact] = useState(false);
  useEffect(() => { const f = () => setCompact((c) => (window.scrollY > 64 ? true : window.scrollY < 10 ? false : c)); f(); addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f); }, []);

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

  const first = (s.profile.name || user?.name || "").split(" ")[0];
  const hr = new Date().getHours(), hello = hr < 5 ? "Hi" : hr < 12 ? "Good morning" : hr < 17 ? "Good afternoon" : "Good evening";
  const upd = s.jobsAt ? (() => { const h = Math.floor((Date.now() - s.jobsAt) / 36e5); return h < 1 ? "updated just now" : h < 24 ? `updated ${h}h ago` : `updated ${Math.floor(h / 24)}d ago`; })() : "";
  const sub = s.tab === "matches" ? `${hello}${first ? ", " + first : ""} · ${ranked.length} ${ranked.length === 1 ? "match" : "matches"}${upd ? " · " + upd : ""}` : s.tab === "applied" ? "Track every application in one place." : s.tab === "alerts" ? "New matches and follow-up reminders." : "Your CV, skills and settings.";
  useEffect(() => {
    const A = (window as any).Capacitor?.Plugins?.App; if (!A?.addListener) return;
    const h = A.addListener("backButton", () => {
      if (document.querySelector(".sheet")) { dispatchEvent(new Event("mp-close-sheet")); return; }
      if (useStore.getState().tab !== "matches") { useStore.getState().setTab("matches"); return; }
      A.exitApp?.();
    });
    return () => { Promise.resolve(h).then((x: any) => x?.remove?.()); };
  }, []);
  useEffect(() => {
    const t = history.state?.mpTab; if (t && t !== useStore.getState().tab) useStore.getState().setTab(t);
    const pop = () => { const st = history.state; if (st?.mpSheet) return; useStore.getState().setTab(st?.mpTab || "matches"); };
    addEventListener("popstate", pop); return () => removeEventListener("popstate", pop);
  }, []);
  useEffect(() => {
    const cur = history.state?.mpTab || "matches"; if (cur === s.tab || history.state?.mpSheet) return;
    if (s.tab === "matches") history.back();
    else if (history.state?.mpTab) history.replaceState({ mpTab: s.tab }, "");
    else history.pushState({ mpTab: s.tab }, "");
  }, [s.tab]);
  if (!s.onboarded) return <><Onboarding /><Toast /></>;
  return (
    <div className="app">
      <header className={"topbar" + (compact ? " compact" : "")}><div className="ttl"><h1>{TITLES[s.tab]}</h1>{sub && <p>{sub}</p>}</div>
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
