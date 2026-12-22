import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import type { Ranked } from "../../core/types";
import { FCOL } from "../../core/colors";
import { famOf } from "../../core/families";
import { ScoreRing } from "../components/ScoreRing";
import { IconPin, IconBriefcase, IconGlobe, IconClock, IconMail, IconLink, IconX, IconStar, IconTick, IconInfo } from "../components/Icons";
import { useStore } from "../../state/store";

export type Dir = "left" | "right" | "up";
const ago = (t: number | null) => { if (!t) return ""; const d = Math.floor((Date.now() - t) / 864e5); return d <= 0 ? "today" : d + "d ago"; };
const mono = (s: string) => (s.match(/[A-Za-z0-9]/g) || ["?"]).slice(0, 2).join("").toUpperCase();

const LVL: Record<string, string> = { intern: "Internship", entry: "Fresher", mid: "Mid level", senior: "Senior" };
const ico = (n: ReactNode) => <span className="ico">{n}</span>;
function Card({ x, i, fire, open }: { x: Ranked; i: number; fire: (d: Dir) => void; open: () => void }) {
  const { j, m } = x;
  const mine = new Set(useStore.getState().profile.skills);
  const col = FCOL[famOf(j)] || "#d9d9d9";
  const have = [...j.sk].filter((k) => mine.has(k)), miss = [...j.sk].filter((k) => !mine.has(k));
  const blurb = (j.desc || "").replace(/\s+/g, " ").trim();
  const verdict = m.s >= 80 ? "Strong fit" : m.s >= 60 ? "Good fit" : m.s >= 40 ? "Partial fit" : "Stretch";
  return (
    <div className="dcard" data-id={j.id} data-top={i === 0 ? "" : undefined} style={{ ["--i" as any]: i, ["--fc" as any]: col }}>
      <div className="stamp apply">APPLY</div><div className="stamp skip">SKIP</div><div className="stamp save">SAVED</div>
      <div className="dhead">
        <span className="dav" style={{ background: col }}>{mono(j.company)}</span>
        <span className="dwho"><b>{j.company}</b><small>{j.source.split("·")[0]} · {ago(j.posted)}</small></span>
        <ScoreRing score={m.s} />
        <button className="infobtn" aria-label="Job details" onClick={(e) => { e.stopPropagation(); open(); }}><span className="ico"><IconInfo /></span></button>
      </div>
      <div className="dbody">
        <h2 className="dtitle">{j.title}</h2>
        <div className="dfacts">
          {j.location && <span>{ico(<IconPin />)}{j.location.length > 24 ? j.location.slice(0, 22) + "…" : j.location}</span>}
          <span>{ico(<IconBriefcase />)}{j.level === "mid" && !/\b(mid|ii|iii|3\+)\b/i.test(j.title) ? "Level not stated" : LVL[j.level]}{j.type !== "unknown" && j.type.toLowerCase() !== (LVL[j.level] || "").toLowerCase() ? " · " + j.type : ""}</span>
          {j.mode !== "unknown" && <span>{ico(<IconGlobe />)}{j.mode}</span>}
          <span className={"dvia " + (j.emails.length ? "mail" : "web")}>{ico(j.emails.length ? <IconMail /> : <IconLink />)}{j.emails.length ? "Email apply" : "Website apply"}</span>
        </div>
        <div className="dfit">
          <div className="dfit-h"><b>{verdict}</b><small>{j.sk.size ? `${have.length} of ${j.sk.size} skills` : "matched on title and field"}</small></div>
          <div className="chips">
            {have.slice(0, 3).map((s) => <span key={s} className="chip ok">{ico(<IconTick />)}{s}</span>)}
            {miss.slice(0, Math.max(0, 4 - Math.min(3, have.length))).map((s) => <span key={s} className="chip ghost">{s}</span>)}
            {x.loose && <span className="chip warn">Stretch</span>}
          </div>
        </div>
        {blurb && <p className="dblurb">{blurb}</p>}
      </div>
      <div className="dstub" onPointerDown={(e) => e.stopPropagation()}>
        <button className="rb n" onClick={() => fire("left")} aria-label="Skip"><IconX /></button>
        <button className="rb s" onClick={() => fire("up")} aria-label="Save"><IconStar /></button>
        <button className="rb y" onClick={() => fire("right")} aria-label="Apply"><IconTick />{j.emails.length ? "Apply by email" : "Apply"}</button>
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
      <div className="deck" ref={stage}>{cur.map((x, i) => <Card key={x.j.id} x={x} i={i} fire={fire} open={() => onOpen(x)} />).reverse()}</div>
      <p className="xs mut center">{items.length} left in deck</p>
    </div>
  );
}
