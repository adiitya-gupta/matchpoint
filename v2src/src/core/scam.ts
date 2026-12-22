import type { Job } from "./types";
const DAY = 864e5;
const FREEMAIL=/@(gmail|yahoo|outlook|hotmail|rediffmail|protonmail|live|aol)\./i;
const _sc=new Map<string,{lvl:string;txt:string}[]>();
export function scamOf(j:Job){
  if(_sc.has(j.id))return _sc.get(j.id);const t=(j.title+" "+j.desc),out:{lvl:string;txt:string}[]=[];
  if(/(registration|security|joining|training|processing|kit|onboarding|interview|application|refundable)\s+(fee|fees|charges?|deposit|amount)|(pay|deposit)\s+(rs\.?|inr|₹|\$)?\s*\d[\d,]*\s*(to|for)\s+(join|register|get|start|confirm|activate)/i.test(t))out.push({lvl:"high",txt:"Asks you to pay a fee or deposit. Real employers never charge candidates."});
  if(/earn\s+(up\s+to\s+)?(rs\.?|inr|₹|\$)?\s*\d[\d,]*\s*(\/|per|a)\s*(day|daily|week|weekly|hour)/i.test(t)||/guaranteed\s+(income|salary|job|placement)|no\s+interview\s+(required|needed)|100%\s+(job\s+)?guarantee/i.test(t))out.push({lvl:"high",txt:"Promises guaranteed money or a job without an interview."});
  if(/(whatsapp|telegram)/i.test(t)&&/(contact|apply|message|send|join)[^.]{0,60}(whatsapp|telegram)|(whatsapp|telegram)[^.]{0,40}(only|to apply|your cv|resume)/i.test(t))out.push({lvl:"mid",txt:"Wants you to continue on WhatsApp/Telegram instead of a company channel."});
  if(j.emails.some((e:string)=>FREEMAIL.test(e))&&!j.direct)out.push({lvl:"mid",txt:"Contact is a free email address (Gmail/Yahoo etc.), not a company domain."});
  if(/send\s+(your\s+)?(aadhaar|aadhar|pan\s+card|bank\s+(details|account)|passport|otp)/i.test(t))out.push({lvl:"high",txt:"Asks for ID or bank details before any offer."});
  if(j.company==="Company"||!j.company)out.push({lvl:"low",txt:"Company name is missing from the posting."});
  _sc.set(j.id,out);return out}
export function signals(j:Job,now=Date.now()){
  const R:[string,string][]=[];let p=0;const age=j.posted?(now-j.posted)/DAY:null;
  if(age!=null){if(age<=3){p+=2;R.push(["ok","Posted "+(age<1?"today":Math.round(age)+" day(s) ago")+". Fresh postings get most replies."])}else if(age<=10){p+=1;R.push(["ok","Posted "+Math.round(age)+" days ago."])}else if(age>30){p-=2;R.push(["r","Posted "+Math.round(age)+" days ago. It may already be filled."])}}
  else R.push(["w","No posting date from this source."]);
  if(j.emails.length){p+=2;R.push(["ok","Posting publishes a contact email. A direct mail skips the portal queue."])}
  if(j.direct){p+=1;R.push(["ok","Taken straight from the company's own job board."])}
  if((j.desc||"").length<250){p-=1;R.push(["w","Very short description. Hard to judge the real requirement."])}
  return{p,label:p>=3?"hot":p>=1?"warm":"cold",R}}
export function badgeKinds(j:Job){return{scam:scamOf(j).some(x=>x.lvl==="high")?"high":scamOf(j).some(x=>x.lvl==="mid")?"mid":"",signal:signals(j).label}}
