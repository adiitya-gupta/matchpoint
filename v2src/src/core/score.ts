import { famOf, famOK, ADJ } from "./families";
import { IN_RE } from "./normalize";
import { scamOf } from "./scam";
import type { Job, Match, Prefs, Profile, Ranked, Tracked } from "./types";

const DAY = 864e5;
export function score(j:Job,P:Profile,F:Prefs,hypo:string[]=[],now:number=Date.now()):Match{
  const mine=new Set([...P.skills,...hypo]);
  const hit=[...j.sk].filter(s=>mine.has(s)),tHit=[...j.tSk].filter(s=>mine.has(s));
  const denom=Math.max(3,Math.min(j.sk.size,8));
  const fams=P.roles.length?P.roles:[];const jf=famOf(j);let role=0;
  if(fams.includes(jf))role=1;else if(fams.some(r=>(ADJ[r]||[] as string[]).includes(jf)))role=.5;else if(tHit.length)role=.5;else if(!fams.length)role=.3;
  let skill=j.sk.size?Math.min(1,(hit.length+tHit.length*0.7)/denom):(role===1?0.4:0.15);
  if(role===1&&hit.length===0&&j.sk.size)skill=Math.max(skill,.2);
  const L=F.levels;let lvl=({intern:L.includes("intern")?1:L.includes("entry")?.7:.2,entry:L.includes("entry")?1:L.includes("intern")?.8:.6,mid:L.includes("mid")?1:L.includes("entry")?.55:.3,senior:L.includes("senior")?1:0.05})[j.level];
  const mode=({remote:F.modes.includes("remote"),hybrid:F.modes.includes("hybrid"),onsite:F.modes.includes("onsite"),unknown:true})[j.mode]?1:0.2;
  const age=j.posted?(now-j.posted)/DAY:null;const rec=age==null?.5:age<=3?1:age<=7?.9:age<=14?.75:age<=30?.55:age<=60?.3:.1;
  const s=Math.round(100*(.38*skill+.24*role+.16*lvl+.07*mode+.15*rec));
  const flags:[string,string][]=[];
  if(j.req>P.expYears+1)flags.push(["r","Needs "+j.req+"+ yrs"]);
  if(j.batches.length&&P.gradYear&&!j.batches.includes(+P.gradYear))flags.push(["r","Batch "+j.batches.join("/")+" only"]);
  if(j.restricted)flags.push(["w","Region: "+j.location.slice(0,24)]);
  if(age!=null&&age>45)flags.push(["w","Old posting"]);
  return{s,hit,miss:[...j.sk].filter(x=>!mine.has(x)).slice(0,4),flags,mismatch:flags.some(f=>f[1].startsWith("Needs")||f[1].startsWith("Batch"))};
}

export interface Ctx { profile: Profile; prefs: Prefs; skip: Record<string, number>; track: Record<string, Tracked>; now?: number }
export function reason(j:Job,m:Match,ctx:Ctx,skipQ=false,loose=false):string|null{
  const F=ctx.prefs,P=ctx.profile,now=ctx.now??Date.now();
  if(!skipQ&&F.q){const q=F.q.toLowerCase();if(!(j.title+" "+j.company+" "+j.location+" "+j.tags.join(" ")).toLowerCase().includes(q))return"search"}
  {const ty:string=j.type!=="unknown"?j.type:(/intern|trainee|apprentice/i.test(j.title)?"internship":"unknown");if(F.types.length<4&&ty==="unknown"?!F.types.includes("full-time"):(ty!=="unknown"&&!F.types.includes(ty as any)))return"job type"}
  if(loose){if(j.level==="senior"&&!F.levels.includes("senior")||j.req>P.expYears+3)return"level"}else if(!F.levels.includes(j.level)&&!(j.level==="mid"&&F.levels.includes("entry")&&j.req<=P.expYears+1))return"level";
  if(j.mode!=="unknown"&&!F.modes.includes(j.mode))return"work mode";
  const terms=F.locs.split(",").map((s:string)=>s.trim().toLowerCase()).filter(Boolean);const lc=j.location.toLowerCase();
  const locOK=!terms.length||terms.some((t:string)=>t!=="remote"&&lc.includes(t))||(F.country&&IN_RE.test(j.location)&&/india/i.test(F.country));
  const remOK=j.mode==="remote"&&F.modes.includes("remote")&&(terms.includes("remote")||terms.includes("worldwide"));
  if(F.hideRestricted&&j.restricted)return"remote but restricted to other regions";
  if(!(locOK||remOK))return"location";
  if(F.posted&&j.posted&&(now-j.posted)/DAY>(loose?Math.max(90,F.posted):F.posted))return"older than "+F.posted+" days";
  if(!loose&&F.hideMismatch&&m.mismatch)return"needs more experience / other batch";
  if(F.fieldOnly&&!famOK(P.roles,famOf(j),m.hit.length+[...j.tSk].filter((x:string)=>P.skills.includes(x)).length))return"different field";
  if(!loose&&P.skills.length>=2&&j.sk.size>0&&m.hit.length===0&&!P.roles.includes(famOf(j))&&![...j.tSk].some((t:string)=>P.skills.includes(t)))return"no skill overlap";
  if(!loose&&m.s<F.minScore)return"below min match";
  if(ctx.skip[j.id])return"skipped";
  if(F.hideScam&&scamOf(j).some(x=>x.lvl==="high"))return"possible scam";
  if(F.via==="email"&&!j.emails.length)return"no email";if(F.via==="site"&&j.emails.length)return"has email";
  if(F.hideApplied&&ctx.track[j.id]&&ctx.track[j.id].status!=="saved")return"already applied";
  return null;
}

export interface RankResult { ranked: Ranked[]; all: Ranked[] }
export function rankJobs(jobs: Job[], ctx: Ctx, hypo: string[] = []): RankResult {
  const { profile, prefs } = ctx;
  if (!profile.skills.length && !profile.roles.length) return { ranked: [], all: [] };
  const all: Ranked[] = jobs.map((j) => ({ j, m: score(j, profile, prefs, hypo, ctx.now) }));
  const ranked = all.filter((x) => !reason(x.j, x.m, ctx));
  const cmp = prefs.sort === "new"
    ? (a: Ranked, b: Ranked) => (b.j.posted || 0) - (a.j.posted || 0)
    : (a: Ranked, b: Ranked) => b.m.s - a.m.s || (b.j.posted || 0) - (a.j.posted || 0);
  ranked.sort(cmp);
  if (ranked.length < 30 && !prefs.touched) {
    const strict = new Set(ranked.map((x) => x.j.id));
    const extra = all
      .filter((x) => !strict.has(x.j.id) && !reason(x.j, x.m, ctx, false, true) && x.m.s >= 12)
      .sort((a, b) => b.m.s - a.m.s || (b.j.posted || 0) - (a.j.posted || 0))
      .slice(0, Math.max(10, 40 - ranked.length));
    extra.forEach((x) => { x.loose = true; ranked.push(x); });
  }
  return { ranked, all };
}

/** Why jobs are hidden, with counts (strict mode). */
export function hiddenReasons(all: Ranked[], ctx: Ctx): Record<string, number> {
  const c: Record<string, number> = {};
  all.forEach(({ j, m }) => {
    const r = reason(j, m, ctx);
    if (r && r !== "skipped" && r !== "already applied") c[r] = (c[r] || 0) + 1;
  });
  return c;
}

