import type { RawJob } from "../src/core/types";

const UA = { "User-Agent": "MatchPointBot/2.0 (+https://adiitya-gupta.github.io/matchpoint/)" };

export async function getJSON(url: string, ms = 25000): Promise<any> {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(url, { headers: UA, signal: ctl.signal });
    if (!r.ok) throw new Error("HTTP " + r.status);
    return await r.json();
  } finally { clearTimeout(t); }
}
export async function getText(url: string, ms = 25000): Promise<string> {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(url, { headers: UA, signal: ctl.signal });
    if (!r.ok) throw new Error("HTTP " + r.status);
    return await r.text();
  } finally { clearTimeout(t); }
}
const ts = (v: any): number | null => { const t = typeof v === "number" ? v : Date.parse(v); return Number.isNaN(t) ? null : t; };

export interface Source { id: string; run: () => Promise<RawJob[]> }

/* ---------- parsers (pure, unit-tested) ---------- */
export const parse = {
  remotive: (d: any): RawJob[] => (d.jobs || []).map((x: any) => ({ source: "Remotive", id: x.id, title: x.title, company: x.company_name, url: x.url, location: x.candidate_required_location, remote: true, type: x.job_type, posted: ts(x.publication_date), desc: x.description, tags: x.tags || [], salary: x.salary })),
  remoteok: (d: any): RawJob[] => (d as any[]).filter((x) => x.position).map((x) => ({ source: "RemoteOK", id: x.id, title: x.position, company: x.company, url: x.url || "https://remoteok.com/remote-jobs/" + x.slug, location: x.location || "", remote: true, posted: ts(x.date), desc: x.description, tags: x.tags || [], salary: x.salary_min ? "$" + x.salary_min + "–" + x.salary_max : "" })),
  jobicy: (d: any): RawJob[] => (d.jobs || []).map((x: any) => ({ source: "Jobicy", id: x.id, title: x.jobTitle, company: x.companyName, url: x.url, location: x.jobGeo, remote: true, type: (x.jobType || [])[0], level: x.jobLevel, posted: ts(x.pubDate), desc: x.jobDescription || x.jobExcerpt, tags: x.jobIndustry || [] })),
  arbeitnow: (d: any): RawJob[] => (d.data || []).map((x: any) => ({ source: "Arbeitnow", id: x.slug, title: x.title, company: x.company_name, url: x.url, location: x.location || "", remote: x.remote ? true : null, type: (x.job_types || [])[0], posted: ts((x.created_at || 0) * 1000), desc: x.description, tags: x.tags || [] })),
  himalayas: (d: any): RawJob[] => (d.jobs || []).map((x: any) => ({ source: "Himalayas", id: x.guid || x.applicationLink, title: x.title, company: x.companyName, url: x.applicationLink || x.guid, location: (x.locationRestrictions || []).join(", ") || "Worldwide", remote: true, type: x.employmentType, level: (x.seniority || []).join(" "), posted: ts((x.pubDate || 0) * 1000), desc: x.description || x.excerpt, tags: x.categories || [] })),
  muse: (d: any): RawJob[] => (d.results || []).map((x: any) => ({ source: "TheMuse", id: x.id, title: x.name, company: x.company?.name, url: x.refs?.landing_page, location: (x.locations || []).map((z: any) => z.name).join(", "), remote: (x.locations || []).some((z: any) => /remote|flexible/i.test(z.name)) ? true : null, level: x.levels?.[0]?.short_name || "", posted: ts(x.publication_date), desc: x.contents, tags: (x.categories || []).map((z: any) => z.name) })),
  adzuna: (d: any): RawJob[] => (d.results || []).map((x: any) => ({ source: "Adzuna", id: x.id, title: x.title, company: x.company?.display_name, url: x.redirect_url, location: x.location?.display_name || "India", posted: ts(x.created), desc: x.description, tags: x.category?.label ? [x.category.label] : [], type: x.contract_time === "part_time" ? "part-time" : x.contract_type, salary: x.salary_min ? "₹" + Math.round(x.salary_min) + "–" + Math.round(x.salary_max) : "" })),
  greenhouse: (slug: string, d: any): RawJob[] => (d.jobs || []).map((x: any) => ({ source: "Greenhouse·" + slug, id: x.id, title: x.title, company: x.company_name || slug, url: x.absolute_url, location: x.location?.name, posted: ts(x.first_published || x.updated_at), direct: true })),
  lever: (slug: string, d: any): RawJob[] => (d as any[]).map((x) => ({ source: "Lever·" + slug, id: x.id, title: x.text, company: slug, url: x.hostedUrl, location: (x.categories?.allLocations || [x.categories?.location]).filter(Boolean).join(", "), remote: x.workplaceType === "remote" ? true : x.workplaceType === "onsite" ? false : null, mode: x.workplaceType, type: x.categories?.commitment, posted: x.createdAt, desc: x.descriptionPlain, tags: [x.categories?.team].filter(Boolean), direct: true })),
  ashby: (slug: string, d: any): RawJob[] => (d.jobs || []).filter((x: any) => x.isListed !== false).map((x: any) => ({ source: "Ashby·" + slug, id: x.id, title: x.title, company: slug, url: x.jobUrl, location: x.location, remote: x.isRemote ? true : null, mode: x.workplaceType, type: x.employmentType, posted: ts(x.publishedAt), desc: x.descriptionPlain, tags: [x.department, x.team].filter(Boolean), direct: true })),
  wwr: (xml: string): RawJob[] => {
    const out: RawJob[] = [];
    for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
      const g = (t: string) => (m[1].match(new RegExp("<" + t + ">([\\s\\S]*?)</" + t + ">")) || [])[1]?.replace(/<!\[CDATA\[|\]\]>/g, "").trim() || "";
      const tt = g("title"), i = tt.indexOf(":");
      out.push({ source: "WeWorkRemotely", id: g("guid") || g("link"), title: i > 0 ? tt.slice(i + 1).trim() : tt, company: i > 0 ? tt.slice(0, i).trim() : "", url: g("link"), location: g("region"), remote: true, type: g("type"), posted: ts(g("pubDate")), desc: g("description") });
    }
    return out;
  },
  hnTitle(parts: string[]): string {
    const R = /engineer|developer|designer|manager|analyst|scientist|intern|marketing|sales|support|writer|product|devops|\bsre\b|architect|lead|director|researcher|recruiter|associate|specialist|consultant|full[- ]?stack|front[- ]?end|back[- ]?end|\bml\b|\bai\b/i;
    const skip = /^(remote|onsite|on-site|hybrid|full[- ]?time|part[- ]?time|contract|intern(ship)?|visa|\$|€|£|[A-Z][a-z]+,\s)/i;
    const c = parts.slice(1).filter((p) => p && p.length < 80 && !skip.test(p));
    return c.find((p) => R.test(p)) || c[0] || "Open roles at " + (parts[0] || "company");
  },
};

const GH = "postman browserstack freshworks swiggy phonepe zeta upgrad sharechat dunzo discord airbnb reddit coinbase figma stripe cloudflare databricks gitlab elastic mongodb twilio okta instacart datadog robinhood lyft pinterest dropbox asana groww rubrik scaleai intercom brex anthropic toast samsara observeai juspay chargebee clevertap innovaccer sprinklr thoughtspot druva icertis cohesity nutanix zscaler hashicorp confluent unacademy cleartax khatabook urbancompany lenskart pharmeasy navi slice jupiter ola rapido zepto udaan cars24 spinny cure vedantu physicswallah scaler newtonschool turing appsflyer zendesk netapp commvault amagi coinswitch cashfree mpl dream11 gameskraft nykaa myntra".split(" ");
const LV = "zepto udaan rapido slice navi jupiter khatabook lenskart pharmeasy upgrad ather bharatpe zomato whatfix gupshup yellowai postman palantir cred meesho zeta paytm dreamsports sharechat spotify netlify highspot whoop mindtickle".split(" ");
const AB = "ashby razorpay zepto groww juspay phonepe cred slice setu atlan hasura postman browserstack leadsquared linear notion sarvam supabase cohere ramp openai".split(" ");

const safe = async (f: () => Promise<RawJob[]>): Promise<RawJob[]> => { try { return await f(); } catch { return []; } };

export function buildSources(env: Record<string, string | undefined> = process.env): Source[] {
  const S: Source[] = [];
  const REMOTIVE = ["software-dev", "data", "marketing", "writing", "sales", "customer-support", "hr", "finance-legal", "design", "product", "business", "all-others"];
  S.push({ id: "Remotive", run: async () => (await Promise.all(REMOTIVE.map((c) => safe(async () => parse.remotive(await getJSON("https://remotive.com/api/remote-jobs?category=" + c + "&limit=200")))))).flat() });
  S.push({ id: "RemoteOK", run: async () => parse.remoteok(await getJSON("https://remoteok.com/api")) });
  const IND = ["", "marketing", "copywriting", "sales", "supporting", "hr", "finance", "design-multimedia", "product", "management", "data-science", "programming"];
  S.push({ id: "Jobicy", run: async () => (await Promise.all(["india", "apac", ""].flatMap((geo) => IND.map((i) => safe(async () => parse.jobicy(await getJSON("https://jobicy.com/api/v2/remote-jobs?count=100" + (geo ? "&geo=" + geo : "") + (i ? "&industry=" + i : "")))))))).flat() });
  S.push({ id: "Arbeitnow", run: async () => (await Promise.all([1, 2, 3, 4, 5].map((n) => safe(async () => parse.arbeitnow(await getJSON("https://www.arbeitnow.com/api/job-board-api?page=" + n)))))).flat() });
  S.push({ id: "Himalayas", run: async () => (await Promise.all([0, 20, 40, 60, 80, 100, 120, 140].map((o) => safe(async () => parse.himalayas(await getJSON("https://himalayas.app/jobs/api?limit=20&offset=" + o)))))).flat() });
  const MUSE = ["Software%20Engineering", "Data%20and%20Analytics", "Marketing", "Content", "Sales", "Customer%20Service", "Human%20Resources%20and%20Recruiting", "Accounting", "Design%20and%20UX", "Product", "Business%20Operations", "Education"];
  S.push({ id: "TheMuse", run: async () => (await Promise.all(MUSE.flatMap((c) => ["Internship", "Entry%20Level"].flatMap((l) => [1, 2].map((pg) => safe(async () => parse.muse(await getJSON("https://www.themuse.com/api/public/jobs?page=" + pg + "&category=" + c + "&level=" + l)))))))).flat() });
  const WWR = ["remote-programming-jobs", "remote-full-stack-programming-jobs", "remote-back-end-programming-jobs", "remote-front-end-programming-jobs", "remote-devops-sysadmin-jobs", "remote-sales-and-marketing-jobs", "remote-product-jobs", "remote-customer-support-jobs", "remote-design-jobs", "remote-management-and-finance-jobs", "remote-human-resources-jobs", "all-other-remote-jobs"];
  S.push({ id: "WeWorkRemotely", run: async () => (await Promise.all(WWR.map((c) => safe(async () => parse.wwr(await getText("https://weworkremotely.com/categories/" + c + ".rss")))))).flat() });
  S.push({ id: "HN Who's Hiring", run: async () => {
    const h = await getJSON("https://hn.algolia.com/api/v1/search_by_date?tags=story,author_whoishiring&hitsPerPage=12");
    const sts = h.hits.filter((x: any) => /who is hiring/i.test(x.title)).slice(0, 3);
    const out: RawJob[] = [];
    for (const st of sts) for (const pg of [0, 1]) {
    const d = await getJSON("https://hn.algolia.com/api/v1/search_by_date?tags=comment,story_" + st.objectID + "&hitsPerPage=1000&page=" + pg).catch(() => ({ hits: [] }));
    for (const c of d.hits || []) {
      if (c.parent_id && c.parent_id != +st.objectID) continue;
      const html: string = c.comment_text || "";
      const t = html.replace(/<p>/g, "\n").replace(/<[^>]+>/g, " ").replace(/&#x2F;/g, "/").replace(/&amp;/g, "&");
      const first = t.split("\n")[0].slice(0, 160);
      if (!first.includes("|") || /seeking|looking for (work|a job|opportunit)|open to work|available for|hire me/i.test(t.slice(0, 260))) continue;
      const parts = first.split("|").map((s) => s.trim());
      const links = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1].replace(/&#x2F;/g, "/").replace(/&amp;/g, "&").replace(/&#x3D;/g, "=").replace(/&#x3F;/g, "?")).filter((u) => /^https?:\/\//i.test(u) && !/ycombinator\.com|linkedin\.com\/in\//i.test(u));
      const applyUrl = links.find((u) => /career|jobs|apply|greenhouse|lever|ashby|workable|recruitee|notion\.site|wellfound|boards\./i.test(u)) || links[0] || "";
      const hasEmail = /[\w.+-]+@[\w-]+\.[a-z]{2,}/i.test(t);
      if (!hasEmail && !applyUrl) continue;
      out.push({ source: "HN Who's Hiring", id: c.objectID, title: parse.hnTitle(parts), company: (parts[0] || "").replace(/\s*\(?https?:\/\/[^)\s]*\)?/g, "").trim(), url: "https://news.ycombinator.com/item?id=" + c.objectID, location: parts.slice(1).find((p) => /remote|india|onsite|hybrid|[A-Z][a-z]+,/.test(p)) || "", remote: /remote/i.test(first) ? true : null, posted: ts(c.created_at), desc: t, direct: true, applyUrl });
    }
    }
    return out;
  } });
  GH.forEach((s) => S.push({ id: "Greenhouse·" + s, run: async () => parse.greenhouse(s, await getJSON("https://boards-api.greenhouse.io/v1/boards/" + s + "/jobs")) }));
  LV.forEach((s) => S.push({ id: "Lever·" + s, run: async () => parse.lever(s, await getJSON("https://api.lever.co/v0/postings/" + s + "?mode=json")) }));
  AB.forEach((s) => S.push({ id: "Ashby·" + s, run: async () => parse.ashby(s, await getJSON("https://api.ashbyhq.com/posting-api/job-board/" + s)) }));
  // India-first, only if the owner added free API keys as repository secrets
  if (env.ADZUNA_APP_ID && env.ADZUNA_APP_KEY) {
    const WHAT = ["intern", "fresher", "marketing", "sales", "finance", "accountant", "hr recruiter", "content writer", "graphic designer", "customer support", "data analyst", "software developer", "business development", "operations", "mechanical engineer"];
    S.push({ id: "Adzuna", run: async () => (await Promise.all(WHAT.flatMap((w) => [1, 2, 3].map((pg) => safe(async () => parse.adzuna(await getJSON(`https://api.adzuna.com/v1/api/jobs/in/search/${pg}?app_id=${env.ADZUNA_APP_ID}&app_key=${env.ADZUNA_APP_KEY}&results_per_page=50&what=${encodeURIComponent(w)}&max_days_old=30`))))))).flat() });
  }
  return S;
}
