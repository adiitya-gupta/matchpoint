import { SKFAM, detect } from "./skills";
export { detect };
export const FAMS:Record<string,[string,RegExp]>={sw:["Software / Full-stack",/software|full[- ]?stack|developer|engineer|\bsde\b|programmer|web dev|devops|\bsre\b|android|\bios\b|mobile app|\bqa\b.*(automation|software)|blockchain/],
be:["Backend",/back[- ]?end|\bapi\b|python|java\b|node|golang|\.net|php|ruby/],fe:["Frontend",/front[- ]?end|react|ui engineer|web developer|angular|vue\b|wordpress developer/],
ds:["Data Science / ML / AI",/data scien|machine learning|\bml\b|\bai\b|\bnlp\b|\bllm|deep learning|computer vision|generative|research (engineer|scientist)|prompt engineer/],
da:["Data / BI Analyst",/data analy|business analy|\bbi\b|analytics|reporting|power bi|tableau|mis (executive|analyst)|data engineer/],
au:["Automation / Integrations",/automation|integration|\brpa\b|workflow|solutions engineer|no[- ]?code|forward deployed|ai engineer|zapier|n8n/],
mk:["Marketing / Growth",/marketing|\bseo\b|\bsem\b|growth (marketing|manager|lead|hacker|associate|intern)|social media|performance (marketing|marketer)|\bbrand|\bppc\b|paid media|campaign|community manager|influencer|demand gen|digital (media|strategist|executive)/],
cw:["Content / Writing",/content (writer|writing|creator|strategist|editor|executive|specialist)|copywrit|technical writer|\beditor\b|journalis|blogger|script ?writer|\bwriter\b|\bauthor\b/],
sl:["Sales / BD",/\bsales\b(?!force)|business development|\bbde\b|\bsdr\b|\bbdr\b|account (executive|manager)|customer success|\bgtm\b|go[- ]to[- ]market|relationship manager|lead gen|telecall|pre-?sales|\bbd\b/],
sp:["Customer Support",/customer (support|service|experience|care)|support (engineer|specialist|executive|associate|agent)|help ?desk|technical support|call cent|client support|chat support|care (executive|associate)|service desk/],
hr:["HR / Recruiting",/\bhr\b|human resources|recruit|talent|people (ops|operations|partner|team)|payroll|hrbp|sourcer|onboarding/],
fi:["Finance / Accounting",/financ|account(ant|ing)|accounts (payable|receivable|executive|assistant)|audit|\btax\b|bookkeep|treasury|investment|equity research|credit|fp&a|banking|actuar|\bca\b|\bcfa\b|risk analyst|invoice|billing|collections/],
dz:["Design / Creative",/designer|\bdesign\b|ui\/ux|\bux\b|\bui\b|graphic|illustrat|animator|animation|motion|video editor|creative (director|lead|designer)|art director|3d artist|photograph|videograph|visual|\bfigma\b/],
pd:["Product",/product (manager|owner|analyst|operations|lead|associate)|\bpm\b|\bapm\b|program(me)? manager/],
op:["Operations / Admin",/founder'?s? office|operations|\bops\b|strategy|chief of staff|project manager|business (operations|associate)|administrat|office manager|executive assistant|coordinator|supply chain|logistics|procurement|vendor|\badmin\b|data entry|assistant manager|\bpa\b|secretary|front ?desk|receptionist/],
en:["Core Engineering",/mechanical|civil|electrical|electronics|structural|site engineer|manufacturing|production engineer|quality (engineer|assurance|control)|\bcad\b|hvac|embedded|vlsi|\bplc\b|maintenance|design engineer|process engineer|instrumentation|\bgraduate engineer trainee\b|\bget\b/],
ed:["Education / Training",/teacher|tutor|instructor|educator|curriculum|faculty|trainer|lecturer|professor|\bmentor\b|subject matter expert|academic/]};
export const FPRI=["hr","fi","sl","sp","mk","cw","en","dz","pd","ed","op","da","ds","au","fe","be","sw"];
export const ADJ:Record<string,string[]>={mk:["cw","dz","sl"],cw:["mk"],sl:["mk","sp"],sp:["sl"],hr:[],fi:[],dz:["mk","pd"],pd:["dz","op"],ed:[],en:[],op:["pd"],da:["ds"],ds:["da","au","be"],au:["sw","be","ds"],fe:["sw"],be:["sw","fe","au","ds"],sw:["be","fe","au"]};
export const EMO:Record<string,string>={sw:"💻",be:"🛠️",fe:"🎨",ds:"🤖",da:"📊",au:"⚙️",mk:"📣",cw:"✍️",sl:"🤝",sp:"🎧",hr:"🧑‍💼",fi:"💰",dz:"🖌️",pd:"🧭",op:"🗂️",en:"🏗️",ed:"🎓"};
export function famOf(j:any):string{if(j.fam)return j.fam;return titleFam(j.title,j.tags)}
export function titleFam(title:any,tags?:string[]):string{const t=String(title||"").toLowerCase();for(const k of FPRI)if(FAMS[k][1].test(t))return k;const g=(tags||[]).join(" ").toLowerCase();if(g)for(const k of FPRI)if(FAMS[k][1].test(g))return k;return"oth"}
export function famOK(roles:string[],f:string,sk:number):boolean{if(!roles.length)return true;if(f==="oth")return sk>0;if(roles.includes(f))return true;return roles.some(r=>(ADJ[r]||[]).includes(f))}
export const EDU_HINT:[RegExp,string][]=[[/b\.?\s?com|m\.?\s?com|\bbaf\b|\bbbi\b|\bca\b|chartered account|\bcfa\b|\bcma\b|mba[^\n]{0,25}financ|banking and finance/i,"fi"],[/mba[^\n]{0,25}market|pgdm[^\n]{0,25}market|mass communication|journalism|bachelor[^\n]{0,20}(media|communication)|\bbmm\b|\bbjmc\b/i,"mk"],[/mba[^\n]{0,25}\bhr\b|human resource|pgdm[^\n]{0,25}\bhr\b/i,"hr"],[/b\.?\s?des\b|bachelor[^\n]{0,20}design|\bbfa\b|fine arts|\bnift\b|\bnid\b|animation and/i,"dz"],[/b\.?\s?ed\b|m\.?\s?ed\b|\bb\.?el\.?ed/i,"ed"],[/mechanical engineer|civil engineer|electrical engineer|electronics (and|&) (communication|telecom)|b\.?\s?tech[^\n]{0,30}(mechanical|civil|electrical|electronics|chemical|mechatronics)/i,"en"],[/mba[^\n]{0,25}(operations|supply)|logistics/i,"op"],[/b\.?\s?tech[^\n]{0,40}(computer|information technology|software|\bcse\b|\bit\b)|\bbca\b|\bmca\b|b\.?\s?sc[^\n]{0,20}computer/i,"sw"],[/data science|machine learning|artificial intelligence/i,"ds"]];
export function detectDomains(text:string,skills:string[]):string[]{
  const sc:Record<string,number>={};const add=(k:string,v:number)=>{sc[k]=(sc[k]||0)+v};
  skills.forEach(c=>{const f=(SKFAM[c]||[]).filter(Boolean);f.forEach(k=>add(k,1/Math.sqrt(f.length)))});
  const lines=text.split(/\n+/).map(x=>x.trim()).filter(Boolean);
  lines.forEach((l,i)=>{if(l.length>120)return;
    const roleLine=/\b(intern|trainee|executive|manager|analyst|developer|engineer|specialist|associate|coordinator|officer|assistant|lead|consultant|head|designer|writer|recruiter|accountant|representative|strategist|apprentice)\b/i.test(l)||i<10;
    if(!roleLine)return;const k=titleFam(l,[]);if(k!=="oth")add(k,i<10?3.5:2.5);});
  EDU_HINT.forEach(([re,k])=>{if(re.test(text))add(k,k==="sw"||k==="ds"?1:3)});
  const arr=Object.entries(sc).sort((a,b)=>b[1]-a[1]);if(!arr.length)return[];
  const mx=arr[0][1];return arr.filter(([,v],i)=>v>=Math.max(2,mx*.45)).slice(0,3).map(x=>x[0]);
}

