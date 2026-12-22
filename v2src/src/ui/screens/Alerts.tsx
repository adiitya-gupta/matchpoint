import { useEffect, useState } from "react";
import { useStore } from "../../state/store";
import { Pip } from "../components/Pip";
import { IconTarget, IconClock, IconBell, IconBulb } from "../components/Icons";

const ICON = { matches: <IconTarget />, followup: <IconClock />, system: <IconBell />, tip: <IconBulb /> } as const;
const when = (t: number) => { const m = Math.floor((Date.now() - t) / 6e4); if (m < 60) return Math.max(1, m) + "m ago"; const h = Math.floor(m / 60); if (h < 24) return h + "h ago"; return Math.floor(h / 24) + "d ago"; };

export function Alerts() {
  const notifs = useStore((s) => s.notifs), readAll = useStore((s) => s.readAll), readOne = useStore((s) => s.readOne), setTab = useStore((s) => s.setTab);
  const [perm, setPerm] = useState<NotificationPermission | "none">("none");
  useEffect(() => { if ("Notification" in window) setPerm(Notification.permission); }, []);
  const ask = async () => { if (!("Notification" in window)) return; setPerm(await Notification.requestPermission()); };
  const unread = notifs.filter((n) => !n.read).length;
  return (
    <div className="stack screen">
      <div className="card row permcard">
        <span className={"nico perm " + (perm === "granted" ? "on" : "")}><span className="ico"><IconBell /></span></span>
        <div className="grow"><b>Phone alerts</b><p className="sm mut" style={{ marginTop: 2 }}>{perm === "granted" ? "On. You get a banner when new matches or follow-ups are found while you open the app." : perm === "denied" ? "Blocked in your browser settings." : "Get a banner for new matches and follow-up reminders."}</p></div>
        {perm !== "granted" && perm !== "denied" && "Notification" in window && <button className="btn ghost" onClick={ask}>Turn on</button>}
      </div>
      <div className="row"><h2 className="grow" style={{ fontSize: 18 }}>Notifications {unread ? <span className="chip info">{unread} new</span> : null}</h2>{unread > 0 && <button className="btn ghost" onClick={readAll}>Mark all read</button>}</div>
      {!notifs.length && <div className="card empty"><Pip mood="sleep" size={88} /><h3>All quiet</h3><p>New matches and follow-up reminders will appear here.</p></div>}
      {notifs.map((n) => (
        <button key={n.id} className="card row nitem" style={{ textAlign: "left", opacity: n.read ? 0.65 : 1 }} onClick={() => { readOne(n.id); if (n.go) setTab(n.go); }}>
          <span className={"nico " + n.kind}><span className="ico">{ICON[n.kind]}</span></span>
          <span className="grow"><b>{n.title}</b><span className="sm mut" style={{ display: "block", marginTop: 2 }}>{n.body}</span></span>
          <span className="xs mut">{when(n.at)}</span>{!n.read && <i className="dot" />}
        </button>
      ))}
    </div>
  );
}
