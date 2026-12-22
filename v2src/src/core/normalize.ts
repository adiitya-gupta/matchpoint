import { detect } from "./skills";
import { titleFam } from "./families";
import type { Job, RawJob } from "./types";

function stripTags(h: string): string {
  return h.replace(/<br\s*\/?>|<\/p>|<\/li>/gi, "\n").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#x2F;/g, "/").replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'");
}
export function plain(h:string):string{if(!h)return"";if(!/[<&]/.test(h))return h;const raw=typeof DOMParser!=="undefined"?(new DOMParser().parseFromString(h,"text/html").body.textContent||""):stripTags(h);return raw.replace(/\s+\n/g,"\n").replace(/\n{3,}/g,"\n\n").trim()}

export const IN_RE = /india|bengaluru|bangalore|mumbai|delhi|noida|gurgaon|gurugram|hyderabad|pune|chennai|kolkata|ahmedabad|jaipur|lucknow|kochi|chandigarh/i;
export function normalizeJob(o:RawJob):Job|null{
  const title=(o.title||"").trim();if(!title||!o.url)return null;
  const desc=plain(o.desc||"").slice(0,5000),loc=(o.location||"").trim();
  const tl=title.toLowerCase();let type:string=o.type||"unknown";
  if(/\bintern(ship)?s?\b|\btrainee\b|apprentice/.test(tl))type="internship";
  type=(({full_time:"full-time",fulltime:"full-time",permanent:"full-time",part_time:"part-time",freelance:"contract",contract:"contract",internship:"internship"} as any)[String(type).toLowerCase().replace(/[\s-]/g,"_")])||(/intern/i.test(type)?"internship":/part/i.test(type)?"part-time":/contract|freelanc/i.test(type)?"contract":/full|perm/i.test(type)?"full-time":"unknown");
  let remote=o.remote;if(remote==null)remote=/remote|work from home|wfh|anywhere/i.test(loc+" "+tl)?true:null;
  const emails=[...new Set((desc.match(/[\w.+-]+@[\w-]+\.[a-z]{2,}(?:\.[a-z]{2,})?/gi)||[]).filter(e=>!/\.(png|jpg|gif|svg)$/i.test(e)))].slice(0,3);
  const j:any={id:o.source+":"+(o.id||o.url),title,company:(o.company||"").replace(/\s*\(?https?:\/\/[^)\s]*\)?/g,"").replace(/\s*\([^)]*\)\s*$/,"").trim().slice(0,48)||"Company",location:loc,remote,type,url:o.url,posted:o.posted||null,desc,tags:o.tags||[],salary:o.salary||"",source:o.source,direct:!!o.direct,emails,hint:(o.level||""),applyUrl:o.applyUrl||""};
  /* derived */
  const txt=title+" "+j.tags.join(" ")+" "+desc;
  j.tSk=detect(title+" "+j.tags.join(" "));j.sk=detect(txt);j.fam=titleFam(title,j.tags);
  const lt=tl+" "+String(j.hint).toLowerCase();
  j.level=/\bintern|trainee|apprentice|student/.test(lt)?"intern":/senior|\bsr\b|\blead\b|principal|staff|head of|director|\bvp\b|architect|manager|expert|senior executive|chief executive/.test(lt)&&!/assistant|associate/.test(lt)?"senior":/junior|\bjr\b|entry|fresher|graduate|associate|new grad|early career|beginner/.test(lt)?"entry":"mid";
  const ym=desc.match(/(\d{1,2})\s*\+?\s*(?:-|to|–)?\s*(\d{1,2})?\s*\+?\s*years?(?:'s)?\s+(?:of\s+)?(?:relevant\s+|professional\s+|work\s+|hands[- ]on\s+|industry\s+|prior\s+)?(?:experience|exp)/i);
  j.req=ym?+ym[1]:0;
  const by=[...desc.matchAll(/((?:20[2-3]\d)(?:\s*(?:,|\/|&|and|or|-|–)\s*20[2-3]\d)*)\s*(?:batch|pass[- ]?outs?|graduat\w*|grads?)/gi)].flatMap((m:any)=>m[1].match(/20[2-3]\d/g).map(Number));
  j.batches=[...new Set(by)];
  const modeTxt=(loc+" "+tl+" "+(o.mode||"")).toLowerCase();
  j.mode=remote===true?"remote":/hybrid/.test(modeTxt)?"hybrid":remote===false?"onsite":"unknown";
  const rl=loc.toLowerCase();
  j.restricted=!!(/^arbeitnow/i.test(o.source)&&!IN_RE.test(loc))||!!(remote&&loc&&!/worldwide|anywhere|global|international|apac|asia|india|^remote$|any|^$/.test(rl)&&/usa|united states|us only|u\.s\.|canada|\buk\b|united kingdom|europe|emea|germany|latam|latin|brazil|australia|\beu\b|north america|americas|us,|, us|new york|california|poland|france|spain|netherlands|mexico|argentina|colombia|ireland|portugal|romania/i.test(rl));
  if(!j.restricted&&/(authori[sz]ed|eligible|legally|permitted)\s+to\s+work\s+(in|within)\s+(the\s+)?(u\.?s\.?a?\.?|united states)|work\s+(must\s+be\s+)?(done|performed)\s+in\s+the\s+u\.?s|must\s+(be\s+(located|based)|reside)\s+in\s+the\s+(u\.?s|united states)|u\.?s\.?\s+(citizens?|persons?)\s+only|no\s+visa\s+sponsorship|without\s+visa\s+sponsorship|remote\s*\(\s*(us|usa|u\.s\.|canada|us\s*(&|and|\/)\s*canada|uk|eu|europe|emea|germany|australia)[^)]*\)|(remote|onsite|hybrid)\s*[|,/-]\s*(us|usa)\b/i.test((j.title+" "+desc).slice(0,4000))){j.restricted=true;if(!j.location)j.location="US only"}
  return j;
}
