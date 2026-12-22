/* Firebase is loaded lazily and only when public/firebase-config.json exists, so the app works fully as a guest. */
import { persistedOf, useStore } from "../state/store";

let cfgPromise: Promise<any | null> | null = null;
const config = () => (cfgPromise ||= fetch(new URL("firebase-config.json", document.baseURI)).then((r) => (r.ok ? r.json() : null)).catch(() => null));

export const authAvailable = async () => !!(await config());

async function fb() {
  const cfg = await config();
  if (!cfg || !cfg.apiKey) throw new Error("Cloud sync is not set up yet.");
  const [{ initializeApp, getApps }, auth, store] = await Promise.all([import("firebase/app"), import("firebase/auth"), import("firebase/firestore")]);
  const app = getApps()[0] || initializeApp(cfg);
  return { auth: auth.getAuth(app), a: auth, db: store.getFirestore(app), s: store };
}

export async function signInGoogle() { const { auth, a } = await fb(); await a.signInWithPopup(auth, new a.GoogleAuthProvider()); }
export async function signInEmail(email: string, pw: string, create: boolean) { const { auth, a } = await fb(); create ? await a.createUserWithEmailAndPassword(auth, email, pw) : await a.signInWithEmailAndPassword(auth, email, pw); }
export async function signOutUser() { const { auth, a } = await fb(); await a.signOut(auth); }

export interface AuthUser { uid: string; email: string | null; name: string | null }
export async function watchAuth(cb: (u: AuthUser | null) => void): Promise<() => void> {
  if (!(await authAvailable())) return () => {};
  const { auth, a } = await fb();
  return a.onAuthStateChanged(auth, (u) => cb(u ? { uid: u.uid, email: u.email, name: u.displayName } : null));
}

/** Pull: newer remote copy wins. Push: debounced local changes. */
export async function startSync(uid: string): Promise<() => void> {
  const { db, s } = await fb();
  const ref = s.doc(db, "users", uid);
  const snap = await s.getDoc(ref);
  const local = persistedOf(useStore.getState());
  if (snap.exists()) {
    const remote = snap.data() as any;
    if ((remote.updatedAt || 0) > (local.updatedAt || 0)) useStore.getState().hydrate({ ...remote, notifs: local.notifs, lastVisit: local.lastVisit });
  }
  let t: ReturnType<typeof setTimeout>;
  const unsub = useStore.subscribe((st) => {
    clearTimeout(t);
    t = setTimeout(() => { const p = persistedOf(st); s.setDoc(ref, { profile: p.profile, prefs: p.prefs, track: p.track, skip: p.skip, onboarded: p.onboarded, updatedAt: p.updatedAt }).catch(() => {}); }, 1500);
  });
  return () => { clearTimeout(t); unsub(); };
}
