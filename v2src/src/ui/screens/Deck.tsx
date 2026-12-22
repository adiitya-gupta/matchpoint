import { useEffect, useRef } from "react";
import type { Ranked } from "../../core/types";
import { FCOL } from "../../core/colors";
import { famOf } from "../../core/families";
import { ScoreRing } from "../components/ScoreRing";

export type Dir = "left" | "right" | "up";
const ago = (t: number | null) => { if (!t) return ""; const d = Math.floor((Date.now() - t) / 864e5); return d <= 0 ? "today" : d + "d ago"; };
const mono = (s: string) => (s.match(/[A-Za-z0-9]/g) || ["?"]).slice(0, 2).join("").toUpperCase();

function Card({ x, i }: { x: Ranked; i: number }) {
  const { j, m } = x;
  const col = FCOL[famOf(j)] || "#d9d9d9";
  return (
    <div className="dcard" data-id={j.id} data-top={i === 0 ? "" : undefined} style={{ ["--i" as any]: i }}>
      <div className="stamp apply">APPLY</div><div className="stamp skip">SKIP</div><div className="stamp save">SAVED</div>
      <div className="dtop"><span className="dav" style={{ background: col }}>{mono(j.company)}</span>
        <span className="dwho"><b>{j.company}</b><small>{j.source.split("·")[0]} · {ago(j.posted)}</small></span>
        <ScoreRing score={m.s} />
      </div>
      <h2 className="dtitle">{j.title}</h2>
      <div className="chips dmeta">
        {j.location && <span className="chip">📍 {j.location.length > 26 ? j.location.slice(0, 24) + "…" : j.location}</span>}
        {j.type !== "unknown" && <span className="chip">{j.type}</span>}
        {j.mode !== "unknown" && <span className="chip">{j.mode}</span>}
        <span className="chip">{j.level === "intern" ? "Intern" : j.level === "entry" ? "Fresher" : j.level === "senior" ? "Senior" : "Mid"}</span>
      </div>
      <div className="chips">
        {j.emails.length ? <span className="chip ok">✉ Email apply</span> : <span className="chip">🔗 Website apply</span>}
        {x.loose && <span className="chip warn">Stretch</span>}
        {m.hit.slice(0, 3).map((s) => <span key={s} className="chip ok">{s}</span>)}
      </div>
      <div className="dstub">
        {j.sk.size ? <span><b>{m.hit.length}/{j.sk.size}</b> skills match</span> : <span><b>Fit</b> from title and field</span>}
        <small>Tap card for details</small>
      </div>
    </div>
  );
}

export function Deck({ items, onSwipe, onOpen }: { items: Ranked[]; onSwipe: (dir: Dir, x: Ranked) => void; onOpen: (x: Ranked) => void }) {
  const stage = useRef<HTMLDivElement>(null);
  const top = items[0];
  const cur = items.slice(0, 3);

  useEffect(() => {
    const el = stage.current?.querySelector<HTMLElement>("[data-top]");
    if (!el || !top) return;
    let sx = 0, sy = 0, dx = 0, dy = 0, on = false, moved = 0, raf = 0, gone = false;
    let hist: [number, number, number][] = [];
    const deck = stage.current!;
    const GL = { right: "34,197,94", left: "239,68,68", up: "59,130,246" };
    const st = (n: string) => el.querySelector<HTMLElement>(".stamp." + n)!;
    const paint = () => {
      raf = 0; const ax = Math.abs(dx), pr = Math.min(1, Math.max(ax, -dy) / 120);
      el.style.transform = `translate3d(${dx}px,${dy}px,0) rotate(${dx / 16}deg)`;
      const horiz = ax >= -dy;
      const a = horiz ? Math.min(1, Math.max(0, dx / 90)) : 0, k = horiz ? Math.min(1, Math.max(0, -dx / 90)) : 0, u = horiz ? 0 : Math.min(1, Math.max(0, -dy / 90));
      [["apply", a], ["skip", k], ["save", u]].forEach(([n, v]) => { const e = st(n as string); e.style.opacity = String(v); e.style.transform = `scale(${0.7 + 0.4 * (v as number)})`; });
      const dir = horiz ? (dx > 0 ? "right" : "left") : "up";
      el.style.setProperty("--glow", `rgba(${GL[dir as Dir]},${(pr * 0.9).toFixed(2)})`);
      deck.style.setProperty("--p", pr.toFixed(3));
    };
    const reset = () => {
      dx = dy = 0; el.style.transition = "transform .5s cubic-bezier(.2,1.5,.4,1),box-shadow .3s"; el.style.transform = ""; el.style.removeProperty("--glow");
      deck.style.setProperty("--p", "0"); ["apply", "skip", "save"].forEach((n) => (st(n).style.opacity = "0"));
      setTimeout(() => { el.style.transition = ""; }, 520);
    };
    const fly = (dir: Dir, vx = 0) => {
      if (gone) return; gone = true; navigator.vibrate?.(12);
      const W = innerWidth, tx = dir === "right" ? W * 1.3 : dir === "left" ? -W * 1.3 : dx * 1.2, ty = dir === "up" ? -innerHeight * 0.9 : Math.min(0, dy) - 60;
      const dur = Math.max(240, Math.min(420, 420 - Math.abs(vx) * 150));
      const s = st(dir === "right" ? "apply" : dir === "left" ? "skip" : "save"); s.style.opacity = "1";
      el.style.transition = `transform ${dur}ms cubic-bezier(.3,.6,.3,1),opacity ${dur}ms ease-in`;
      requestAnimationFrame(() => { el.style.transform = `translate3d(${tx}px,${ty}px,0) rotate(${dir === "right" ? 24 : dir === "left" ? -24 : dx / 16}deg)`; el.style.opacity = "0"; deck.style.setProperty("--p", "1"); });
      setTimeout(() => onSwipe(dir, top), dur - 20);
    };
    const down = (e: PointerEvent) => { if ((e.target as HTMLElement).closest("a,button")) return; moved = 0; on = true; hist = []; sx = e.clientX; sy = e.clientY; el.classList.add("drag"); el.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => {
      if (!on) return; moved = Math.max(moved, Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy));
      dx = e.clientX - sx; dy = Math.min(0, e.clientY - sy) + Math.max(0, (e.clientY - sy) * 0.2);
      const t = performance.now(); hist.push([t, dx, dy]); while (hist.length > 1 && t - hist[0][0] > 120) hist.shift();
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const up = () => {
      if (!on) return; on = false; el.classList.remove("drag"); cancelAnimationFrame(raf); raf = 0;
      if (moved < 10) { reset(); onOpen(top); return; }
      let vx = 0, vy = 0;
      if (hist.length > 1) { const f = hist[0], l = hist[hist.length - 1], dt = Math.max(1, l[0] - f[0]); vx = (l[1] - f[1]) / dt; vy = (l[2] - f[2]) / dt; }
      const fl = Math.abs(vx) > 0.55 || vy < -0.55;
      if (dx > 110 || (fl && vx > 0.55 && dx > 30)) fly("right", vx);
      else if (dx < -110 || (fl && vx < -0.55 && dx < -30)) fly("left", vx);
      else if (dy < -110 || (vy < -0.55 && dy < -30)) fly("up", vx);
      else reset();
    };
    el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
    const key = (e: KeyboardEvent) => { if (/INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName)) return; if (e.key === "ArrowRight") fly("right"); else if (e.key === "ArrowLeft") fly("left"); else if (e.key === "ArrowUp") { e.preventDefault(); fly("up"); } };
    addEventListener("keydown", key);
    (el as any)._fly = fly;
    return () => { el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); removeEventListener("keydown", key); cancelAnimationFrame(raf); };
  }, [top?.j.id]);

  const fire = (dir: Dir) => (stage.current?.querySelector<any>("[data-top]"))?._fly?.(dir);
  return (
    <div className="deckwrap">
      <div className="deck" ref={stage}>{cur.map((x, i) => <Card key={x.j.id} x={x} i={i} />).reverse()}</div>
      <div className="deckbtns">
        <button className="rb n" onClick={() => fire("left")} aria-label="Skip">✕</button>
        <button className="rb s" onClick={() => fire("up")} aria-label="Save">★</button>
        <button className="rb y" onClick={() => fire("right")} aria-label="Apply">✓</button>
      </div>
      <p className="xs mut center">{items.length} left in deck</p>
    </div>
  );
}
