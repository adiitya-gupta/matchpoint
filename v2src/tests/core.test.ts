import { describe, expect, it } from "vitest";
import { parseCV } from "../src/core/cv";
import { normalizeJob } from "../src/core/normalize";
import { rankJobs, reason, score, type Ctx } from "../src/core/score";
import { DEFAULT_PREFS, DEFAULT_PROFILE } from "../src/core/prefs";
import { CVS } from "./fixtures";
import type { RawJob } from "../src/core/types";

const NOW = Date.UTC(2026, 11, 22);
const raw = (o: Partial<RawJob> & { title: string }): RawJob => ({
  source: "Test", id: o.title, url: "https://example.com/" + encodeURIComponent(o.title),
  company: "Acme", location: "India", remote: true, posted: NOW - 2 * 864e5, desc: "", ...o,
});
const jobs = (list: Array<Partial<RawJob> & { title: string }>) => list.map((r) => normalizeJob(raw(r))!).filter(Boolean);
const ctxFor = (cv: string, prefs = {}): Ctx => {
  const p = parseCV(cv);
  return { profile: { ...DEFAULT_PROFILE, ...p }, prefs: { ...DEFAULT_PREFS, ...prefs }, skip: {}, track: {}, now: NOW };
};

describe("CV domain detection", () => {
  it.each([["marketing", "mk"], ["finance", "fi"], ["hr", "hr"], ["design", "dz"], ["mech", "en"]])("%s CV -> %s", (k, fam) => {
    expect(parseCV(CVS[k]).roles).toContain(fam);
  });
  it("dev CV lands in tech families", () => {
    const r = parseCV(CVS.dev).roles;
    expect(r.some((x) => ["ds", "be", "da", "sw"].includes(x))).toBe(true);
  });
});

describe("matching", () => {
  const list = jobs([
    { title: "Digital Marketing Intern", desc: "SEO, social media marketing, Meta Ads, Google Analytics, content calendar." },
    { title: "Accounts Assistant Intern", desc: "Tally, GST, bookkeeping, accounts payable." },
    { title: "Machine Learning Engineer", desc: "Python, PyTorch, MLOps, 4+ years experience." },
    { title: "Senior Brand Manager", desc: "8+ years experience in brand marketing." },
  ]);
  it("marketing CV ranks marketing intern first and hides other fields", () => {
    const ctx = ctxFor(CVS.marketing);
    const { ranked } = rankJobs(list, ctx);
    expect(ranked[0].j.title).toBe("Digital Marketing Intern");
    expect(ranked.map((x) => x.j.title)).not.toContain("Accounts Assistant Intern");
    expect(ranked.map((x) => x.j.title)).not.toContain("Machine Learning Engineer");
  });
  it("senior roles are not shown to fresher", () => {
    const { ranked } = rankJobs(list, ctxFor(CVS.marketing));
    expect(ranked.every((x) => x.j.level !== "senior")).toBe(true);
  });
  it("score is within 0..100", () => {
    const ctx = ctxFor(CVS.marketing);
    list.forEach((j) => { const s = score(j, ctx.profile, ctx.prefs, [], NOW).s; expect(s).toBeGreaterThanOrEqual(0); expect(s).toBeLessThanOrEqual(100); });
  });
});

describe("filters actually filter", () => {
  const list = jobs([
    { title: "Python Intern", desc: "Python SQL internship", type: "internship" },
    { title: "Python Developer", desc: "Python SQL Django", type: "full_time" },
    { title: "Data Analyst", desc: "SQL Excel Power BI" },
  ]);
  it("internship-only keeps only internships", () => {
    const ctx = ctxFor(CVS.dev, { types: ["internship"], levels: ["intern", "entry", "mid"], touched: true });
    const { ranked } = rankJobs(list, ctx);
    expect(ranked.length).toBeGreaterThan(0);
    expect(ranked.every((x) => x.j.type === "internship")).toBe(true);
  });
  it("intern level only excludes mid jobs", () => {
    const ctx = ctxFor(CVS.dev, { levels: ["intern"], touched: true });
    const { ranked } = rankJobs(list, ctx);
    expect(ranked.every((x) => x.j.level === "intern")).toBe(true);
  });
  it("stretch jobs are not added after the user touched filters", () => {
    const ctx = ctxFor(CVS.dev, { touched: true });
    expect(rankJobs(list, ctx).ranked.some((x) => x.loose)).toBe(false);
  });
  it("reason explains hidden jobs", () => {
    const ctx = ctxFor(CVS.dev, { types: ["internship"], touched: true });
    const x = rankJobs(list, ctx).all.find((r) => r.j.title === "Python Developer")!;
    expect(reason(x.j, x.m, ctx)).toBe("job type");
  });
});

describe("job normalisation", () => {
  it("extracts emails and restricted regions", () => {
    const [a] = jobs([{ title: "Growth Intern", desc: "Mail hr@acme.io. Must be authorized to work in the United States." }]);
    expect(a.emails).toEqual(["hr@acme.io"]);
    expect(a.restricted).toBe(true);
  });
  it("drops jobs with no url or title", () => {
    expect(normalizeJob({ source: "x", title: "" } as any)).toBeNull();
  });
});
