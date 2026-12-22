import { useStore } from "../../state/store";
export function Toast() {
  const t = useStore((s) => s.toast);
  if (!t) return null;
  return (<div className="toast" role="status" key={t.id}><span>{t.text}</span>{t.undo && <button onClick={t.undo}>Undo</button>}</div>);
}
