import { SKILLS_TXT } from "./skills.data";
export const SK:{c:string;f:string[]}[]=[];export const ALIAS=new Map<string,string>();
SKILLS_TXT.split("\n").forEach(l=>{const[c,a,f]=l.split("|");SK.push({c,f:(f||"").split(",")});[c.toLowerCase(),...a.split(",")].forEach(x=>{const k=norm(x);if(k.length>1)ALIAS.set(k,c)})});
export function norm(s){return String(s).toLowerCase().replace(/ci\/cd/g,"cicd").replace(/ui\/ux/g,"uiux").replace(/[^a-z0-9+#.]+/g," ").trim()}
export const SKFAM:Record<string,string[]>=Object.fromEntries(SK.map(s=>[s.c,s.f]));
export function detect(text){
  const out=new Set<string>();if(!text)return out;
  const t=norm(text).replace(/(^|\s)\.+|\.+(?=\s|$)/g,"$1");const w=t.split(" ");
  for(let i=0;i<w.length;i++){
    let s=w[i];if(ALIAS.has(s))out.add(ALIAS.get(s));
    if(i+1<w.length){s=w[i]+" "+w[i+1];if(ALIAS.has(s))out.add(ALIAS.get(s))}
    if(i+2<w.length){s=w[i]+" "+w[i+1]+" "+w[i+2];if(ALIAS.has(s))out.add(ALIAS.get(s))}
  }
  return out;
}
