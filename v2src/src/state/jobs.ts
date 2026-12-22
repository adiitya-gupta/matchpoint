import { normalizeJob } from "../core/normalize";
import { parse } from "../../scripts/sources";
import type { Job, RawJob } from "../core/types";

export interface JobsResult { jobs: Job[]; at: number | null; source: "feed" | "live" }

const dataUrl = () => new URL("../data/jobs.json", document.baseURI).toString();

const toJobs = (raw: RawJob[]): Job[] => raw.map((r) => normalizeJob(r)).filter(Boolean) as Job[];

/** Live fallback used only if the scheduled feed does not exist yet. Only CORS-friendly sources. */
async function liveFallback(): Promise<RawJob[]> {
  const get = async (u: string) => { const r = await fetch(u); if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); };
  const tasks: Promise<RawJob[]>[] = [
    ...["software-dev", "data", "marketing", "writing", "sales", "customer-support", "hr", "finance-legal", "design", "product"].map((c) => get("https://remotive.com/api/remote-jobs?category=" + c + "&limit=100").then(parse.remotive).catch(() => [])),
    get("https://jobicy.com/api/v2/remote-jobs?count=100&geo=india").then(parse.jobicy).catch(() => []),
    get("https://www.arbeitnow.com/api/job-board-api?page=1").then(parse.arbeitnow).catch(() => []),
  ];
  return (await Promise.all(tasks)).flat();
}

export async function loadJobs(): Promise<JobsResult> {
  try {
    const r = await fetch(dataUrl(), { cache: "no-cache" });
    if (r.ok) {
      const d = await r.json();
      if (Array.isArray(d.jobs) && d.jobs.length) return { jobs: toJobs(d.jobs), at: d.generatedAt || null, source: "feed" };
    }
  } catch { /* fall through to live */ }
  const raw = await liveFallback();
  if (!raw.length) throw new Error("No jobs could be loaded. Check your internet and try again.");
  return { jobs: toJobs(raw), at: Date.now(), source: "live" };
}
