import { useMemo, useState } from "react";
import { Sheet } from "../components/Sheet";
import { buildMail, DAILY_MAX, gmailUrl, isMobile, mailtoUrl } from "../../core/apply";
import type { Ranked } from "../../core/types";
import { useStore } from "../../state/store";

export function ApplySheet({ x, onClose }: { x: Ranked; onClose: () => void }) {
  const profile = useStore((s) => s.profile), sentLog = useStore((s) => s.sentLog), logSent = useStore((s) => s.logSent), track_ = useStore((s) => s.track_), showToast = useStore((s) => s.showToast);
  const draft = useMemo(() => buildMail(x.j, x.m, profile), [x, profile]);
  const [to, setTo] = useState(draft.to), [subject, setSubject] = useState(draft.subject), [body, setBody] = useState(draft.body);
  const today = sentLog.filter((t) => Date.now() - t < 864e5).length;
  const limit = today >= DAILY_MAX;
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to.trim());

  const open = () => {
    const d = { to: to.trim(), subject, body };
    if (isMobile()) { const { url, cut } = mailtoUrl(d); location.href = url; if (cut) { navigator.clipboard?.writeText(body).catch(() => {}); showToast("Long mail trimmed. Full text copied."); } }
    else window.open(gmailUrl(d), "_blank", "noopener");
    logSent(); track_(x.j, "applied"); showToast("Mail opened. Attach your CV, then send. Logged in Applied.");
    onClose();
  };
  return (
    <Sheet onClose={onClose} label="Email application">
      <h2 style={{ fontSize: 21 }}>Email application</h2>
      <p className="mut sm" style={{ margin: "4px 0 14px" }}>{today}/{DAILY_MAX} mails opened today. Only facts from your profile are used.</p>
      <div className="stack">
        <label className="field">To<input value={to} onChange={(e) => setTo(e.target.value)} inputMode="email" /></label>
        <label className="field">Subject<input value={subject} onChange={(e) => setSubject(e.target.value)} /></label>
        <label className="field">Message<textarea rows={11} value={body} onChange={(e) => setBody(e.target.value)} /></label>
        <p className="xs mut">A mail link cannot attach files. Attach your CV in your mail app before sending.</p>
      </div>
      {limit && <p className="chip bad" style={{ marginTop: 10 }}>Daily limit of {DAILY_MAX} reached. Try again tomorrow.</p>}
      <div className="sticky stack" style={{ gap: 8 }}>
        <button className="btn block" disabled={!valid || limit} onClick={open}>{isMobile() ? "Open in my mail app" : "Open in Gmail"}</button>
        <div className="row"><button className="btn plain block" onClick={() => { navigator.clipboard?.writeText(body); showToast("Copied"); }}>Copy text</button><button className="btn ghost block" onClick={onClose}>Close</button></div>
      </div>
    </Sheet>
  );
}
