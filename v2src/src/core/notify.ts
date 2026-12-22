import type { Ranked, Tracked } from "./types";

export type NotifKind = "matches" | "followup" | "system" | "tip";
export interface Notif { id: string; kind: NotifKind; title: string; body: string; at: number; read: boolean; go?: "matches" | "applied" | "profile" }

const DAY = 864e5;

/** Build notifications from current state. Pure: same input -> same ids, so nothing is duplicated. */
export function buildNotifications(args: { ranked: Ranked[]; track: Record<string, Tracked>; lastVisit: number; now: number; jobsGeneratedAt: number | null; hasCv: boolean }): Notif[] {
  const { ranked, track, lastVisit, now, jobsGeneratedAt, hasCv } = args;
  const out: Notif[] = [];
  const day = new Date(now).toISOString().slice(0, 10);

  if (!hasCv) out.push({ id: "tip-cv", kind: "tip", title: "Add your CV", body: "Upload your CV once and MatchPoint finds roles in your field.", at: now, read: false, go: "profile" });

  const fresh = ranked.filter((x) => !x.loose && x.j.posted && x.j.posted > lastVisit && x.m.s >= 50);
  if (fresh.length) {
    const top = fresh[0];
    out.push({ id: "matches-" + day, kind: "matches", title: `${fresh.length} new match${fresh.length > 1 ? "es" : ""} since your last visit`, body: `Top: ${top.j.title} at ${top.j.company} (${top.m.s}% match).`, at: now, read: false, go: "matches" });
  }
  Object.entries(track).forEach(([id, t]) => {
    if (t.status === "applied" && t.date) {
      const days = Math.floor((now - t.date) / DAY);
      if (days >= 5 && days < 30) out.push({ id: "followup-" + id, kind: "followup", title: `Follow up: ${t.job.title}`, body: `You applied ${days} days ago to ${t.job.company}. A short follow-up mail often helps.`, at: t.date + 5 * DAY, read: false, go: "applied" });
    }
  });
  if (jobsGeneratedAt && now - jobsGeneratedAt > 2 * DAY) out.push({ id: "stale-" + day, kind: "system", title: "Job list is a bit old", body: "The job list was last refreshed more than 2 days ago. New jobs appear after the next update.", at: now, read: false });
  return out;
}
