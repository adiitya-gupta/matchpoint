import { useStore } from "../../state/store";
export function SwipeTip({ onDone }: { onDone?: () => void }) {
  const mark = useStore((s) => s.markSwipeTip);
  const done = () => { mark(); onDone?.(); };
  return (
    <><div className="scrim" style={{ zIndex: 140 }} />
      <div className="sheet" style={{ zIndex: 150 }} role="dialog" aria-label="How swiping works">
        <div className="grip" />
        <div className="swstage"><span className="swl l1">✕ Skip</span><span className="swl l2">Apply ✓</span><span className="swl l3">★ Save</span>
          <div className="swmove"><div className="swcard"><b>Python Developer Intern</b><small>Acme · Remote</small><div className="chips" style={{ marginTop: 6 }}><span className="chip ok">Python</span><span className="chip ok">SQL</span></div></div><span className="swhand">👆</span></div>
        </div>
        <h2 style={{ fontSize: 22, margin: "14px 0 10px" }}>Swipe to decide</h2>
        <ul className="swlist">
          <li><i className="r">←</i><span>Swipe left to <b>skip</b> a job</span></li>
          <li><i className="g">→</i><span>Swipe right to <b>apply</b>. Email jobs open a ready mail, others open the website</span></li>
          <li><i className="b">↑</i><span>Swipe up to <b>save</b> it for later</span></li>
          <li><i>👆</i><span>Tap the card to see why it fits you</span></li>
        </ul>
        <button className="btn block" onClick={done}>Got it</button>
      </div></>
  );
}
