import { useEffect, type ReactNode } from "react";
export function Sheet({ onClose, children, label }: { onClose: () => void; children: ReactNode; label: string }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", k);
    const prev = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { removeEventListener("keydown", k); document.body.style.overflow = prev; };
  }, [onClose]);
  return (<><div className="scrim" onClick={onClose} /><div className="sheet" role="dialog" aria-modal="true" aria-label={label}><div className="grip" />{children}</div></>);
}
