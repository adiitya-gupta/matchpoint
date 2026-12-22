import { useRef, useState } from "react";
import { parseCV, readCvFile } from "../../core/cv";
import { useStore } from "../../state/store";

export function useCvIngest() {
  const setProfile = useStore((s) => s.setProfile), profile = useStore((s) => s.profile), showToast = useStore((s) => s.showToast);
  const [busy, setBusy] = useState(false);
  const ingest = async (text: string, name: string) => {
    if (!text || text.trim().length < 80) { showToast("Could not read enough text. Try pasting your CV text."); return false; }
    const p = parseCV(text);
    setProfile({ ...p, roles: profile.pinned && profile.roles.length ? profile.roles : p.roles, cvName: name, name: p.name || profile.name, email: p.email || profile.email, phone: p.phone || profile.phone });
    if (!p.skills.length) { showToast("No known skills found. Make sure the skills section is in the text."); return false; }
    return true;
  };
  const fromFile = async (f: File) => { setBusy(true); try { return await ingest(await readCvFile(f), f.name); } catch (e: any) { showToast(e?.message || "Could not read this file"); return false; } finally { setBusy(false); } };
  return { busy, ingest, fromFile };
}

export function CvPicker({ onDone, compact }: { onDone?: () => void; compact?: boolean }) {
  const { busy, ingest, fromFile } = useCvIngest();
  const inp = useRef<HTMLInputElement>(null);
  const [paste, setPaste] = useState(""), [over, setOver] = useState(false);
  const cvName = useStore((s) => s.profile.cvName);
  return (
    <div className="stack">
      <label className={"drop " + (over ? "over" : "")} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={async (e) => { e.preventDefault(); setOver(false); const f = e.dataTransfer.files[0]; if (f && (await fromFile(f))) onDone?.(); }}>
        <input ref={inp} type="file" accept=".pdf,.docx,.txt" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f && (await fromFile(f))) onDone?.(); e.target.value = ""; }} />
        <span className="dropico">{busy ? "…" : "⬆"}</span>
        <b>{busy ? "Reading your CV…" : "Tap to choose your CV"}</b>
        <span className="xs mut">{cvName && !busy ? `Current: ${cvName}` : "PDF, DOCX or TXT. Read on your phone, never uploaded."}</span>
      </label>
      {!compact && (
        <details className="paste"><summary className="sm mut">No file? Paste CV text</summary>
          <textarea rows={6} value={paste} onChange={(e) => setPaste(e.target.value)} placeholder="Paste your CV text here" />
          <button className="btn ghost" style={{ marginTop: 8 }} disabled={paste.length < 80} onClick={async () => { if (await ingest(paste, "pasted text")) onDone?.(); }}>Use this text</button>
        </details>
      )}
    </div>
  );
}
