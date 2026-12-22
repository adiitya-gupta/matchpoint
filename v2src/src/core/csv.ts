import type { Tracked } from "./types";
const q = (v: unknown) => { let s = String(v ?? ""); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
export function trackerCsv(track: Record<string, Tracked>): string {
  const rows = Object.values(track).map((t) => [t.job.title, t.job.company, t.status, t.date ? new Date(t.date).toISOString().slice(0, 10) : "", t.job.url, (t.job.emails || [])[0] || ""]);
  return ["title,company,status,applied,url,email"].concat(rows.map((r) => r.map(q).join(","))).join("\n");
}
