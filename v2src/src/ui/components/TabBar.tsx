import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef } from "react";
import { useStore, type Tab } from "../../state/store";
import { IconBell, IconCheck, IconStar, IconUser } from "./Icons";

const TABS: { id: Tab; label: string; icon: () => ReactNode }[] = [
  { id: "matches", label: "Matches", icon: IconStar },
  { id: "applied", label: "Applied", icon: IconCheck },
  { id: "alerts", label: "Alerts", icon: IconBell },
  { id: "profile", label: "Profile", icon: IconUser },
];

export function TabBar({ counts }: { counts: Partial<Record<Tab, number>> }) {
  const tab = useStore((s) => s.tab), setTab = useStore((s) => s.setTab);
  const nav = useRef<HTMLElement>(null), pill = useRef<HTMLSpanElement>(null);
  const prev = useRef<Tab>(tab);

  const place = () => {
    const n = nav.current, p = pill.current; if (!n || !p) return;
    const on = n.querySelector<HTMLElement>("button.on"); if (!on) return;
    const t0 = performance.now();
    const step = () => {
      const nb = n.getBoundingClientRect(), r = on.getBoundingClientRect();
      p.style.left = r.left - nb.left + "px"; p.style.width = r.width + "px";
      if (performance.now() - t0 < 520) requestAnimationFrame(step);
    };
    step();
  };
  useLayoutEffect(() => {
    nav.current?.style.setProperty("--cols", TABS.map((t) => (t.id === tab ? "1.9fr" : "1fr")).join(" "));
    place();
    if (prev.current !== tab) {
      navigator.vibrate?.(8);
      const b = nav.current?.querySelector<HTMLElement>("button.on");
      b?.classList.remove("pop"); void b?.offsetWidth; b?.classList.add("pop");
      prev.current = tab;
    }
  }, [tab]);
  useEffect(() => {
    addEventListener("resize", place);
    let last = scrollY;
    const onScroll = () => { const y = scrollY, d = y - last; if (Math.abs(d) < 8) return; nav.current?.classList.toggle("away", d > 0 && y > 220); last = y; };
    addEventListener("scroll", onScroll, { passive: true });
    const t = setTimeout(place, 80);
    return () => { removeEventListener("resize", place); removeEventListener("scroll", onScroll); clearTimeout(t); };
  }, []);

  return (
    <nav className="tabbar" ref={nav} aria-label="Main">
      <span className="pill" ref={pill} />
      {TABS.map(({ id, label, icon: Icon }) => (
        <button key={id} className={tab === id ? "on" : ""} onClick={() => { setTab(id); scrollTo({ top: 0 }); }} aria-label={label} aria-current={tab === id ? "page" : undefined}>
          <Icon /><span className="lbl">{label}</span>
          {counts[id] ? <em className="badge" key={counts[id]}>{counts[id]! > 99 ? "99+" : counts[id]}</em> : null}
        </button>
      ))}
    </nav>
  );
}
