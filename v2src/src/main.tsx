import { createRoot } from "react-dom/client";
import "@fontsource-variable/plus-jakarta-sans";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/tabbar.css";
import "./styles/deck.css";
import "./styles/onb.css";
import "./styles/premium.css";
import "./styles/v3.css";
import "./styles/v4.css";
import "./styles/v5.css";
import "./styles/v6.css";
import "./styles/v7.css";
import "./styles/v8.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(<App />);

if ("serviceWorker" in navigator) {
  const had = !!navigator.serviceWorker.controller; let done = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (had && !done) { done = true; location.reload(); } });
  addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") navigator.serviceWorker.getRegistration().then((r) => r?.update()).catch(() => {}); });
}
