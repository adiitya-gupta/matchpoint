import { useEffect, useRef, type ReactNode } from "react";
let sheetSeq = 0; const stack: number[] = [];
export function Sheet({ onClose, children, label }: { onClose: () => void; children: ReactNode; label: string }) {
  const onCloseRef = useRef(onClose); onCloseRef.current = onClose;
  useEffect(() => {
    const id = ++sheetSeq; stack.push(id);
    const closeTop = () => { if (stack[stack.length - 1] === id) onCloseRef.current(); };
    addEventListener("mp-close-sheet", closeTop);
    history.pushState({ ...(history.state || {}), mpSheet: id }, "");
    const pop = () => { if (history.state?.mpSheet !== id) onCloseRef.current(); };
    addEventListener("popstate", pop);
    return () => { stack.splice(stack.indexOf(id), 1); removeEventListener("mp-close-sheet", closeTop); removeEventListener("popstate", pop); if (history.state?.mpSheet === id) history.back(); };
  }, []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", k);
    const prev = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { removeEventListener("keydown", k); document.body.style.overflow = prev; };
  }, [onClose]);
  return (<><div className="scrim" onClick={onClose} /><div className="sheet" role="dialog" aria-modal="true" aria-label={label}><div className="grip" />{children}</div></>);
}
