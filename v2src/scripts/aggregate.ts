import { mkdirSync, writeFileSync } from "node:fs";
import { buildSources } from "./sources";
import { normalizeJob } from "../src/core/normalize";
import type { RawJob } from "../src/core/types";

const OUT = process.argv[2] || "../data";
const MAX_AGE_DAYS = 45;
const MAX_JOBS = 7000;
const now = Date.now();

async function pool<T>(items: T[], n: number, fn: (x: T) => Promise<void>) {
  const q = [...items];
  await Promise.all(Array.from({ length: n }, async () => { while (q.length) await fn(q.shift()!); }));
}

async function main() {
  const sources = buildSources();
  const status: Record<string, { n: number; ok: boolean; err?: string }> = {};
  const all: RawJob[] = [];
  await pool(sources, 8, async (s) => {
    try { const r = await s.run(); status[s.id] = { n: r.length, ok: true }; all.push(...r); }
    catch (e: any) { status[s.id] = { n: 0, ok: false, err: String(e?.message || e) }; }
  });

  const seen = new Set<string>();
  const keep: RawJob[] = [];
  for (const r of all) {
    const j = normalizeJob(r);
    if (!j) continue;
    if (j.restricted) continue;
    if (j.posted && (now - j.posted) / 864e5 > MAX_AGE_DAYS) continue;
    const k = (j.company + "|" + j.title + "|" + j.location).toLowerCase();
    if (seen.has(j.id) || seen.has(k)) continue;
    seen.add(j.id); seen.add(k);
    keep.push({ source: j.source, id: j.id, title: j.title, company: j.company, url: j.url, applyUrl: j.applyUrl || undefined, location: j.location, remote: j.remote, type: j.type, level: j.hint, mode: j.mode, posted: j.posted, desc: j.desc.slice(0, 1200), tags: j.tags.slice(0, 8), salary: j.salary || undefined, direct: j.direct || undefined });
  }
  const india = (j: RawJob) => /india|bengaluru|bangalore|mumbai|delhi|noida|gurgaon|gurugram|hyderabad|pune|chennai|kolkata/i.test(j.location || "") ? 1 : 0;
  keep.sort((a, b) => india(b) - india(a) || (b.posted || 0) - (a.posted || 0));
  const jobs = keep.slice(0, MAX_JOBS);

  mkdirSync(OUT, { recursive: true });
  writeFileSync(OUT + "/jobs.json", JSON.stringify({ v: 1, generatedAt: now, count: jobs.length, jobs }));
  writeFileSync(OUT + "/meta.json", JSON.stringify({ generatedAt: now, total: all.length, kept: jobs.length, sources: status }, null, 1));
  const okN = Object.values(status).filter((s) => s.ok).length;
  console.log(`sources ok ${okN}/${sources.length}, raw ${all.length}, kept ${jobs.length}`);
  if (okN === 0) { console.error("no source worked"); process.exit(1); }
}
main();
