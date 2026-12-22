import { detect } from "./skills";
import { detectDomains } from "./families";
import type { Profile } from "./types";

export type ParsedCV = Pick<Profile, "name" | "email" | "phone" | "github" | "linkedin" | "degree" | "gradYear" | "skills" | "roles" | "highlights">;

export function parseCV(text:string):ParsedCV{
  const p:any={},lines=text.split(/\n+/).map(s=>s.trim()).filter(Boolean);
  const first=lines.find((l:string)=>l.split(/\s+/).length<=4&&!/[@\d:|]/.test(l)&&/^[A-Za-z .'-]+$/.test(l));p.name=first||"";
  p.email=(text.match(/[\w.+-]+@[\w-]+\.[\w.-]+/)||[""])[0];
  p.phone=((text.match(/(?:\+?\d{1,3}[\s-]?)?\d{5}[\s-]?\d{5}/)||[""])[0]).trim();
  p.github=(text.match(/github\.com\/[\w-]+/i)||[""])[0];p.linkedin=(text.match(/linkedin\.com\/in\/[\w-]+/i)||[""])[0];
  const dg=text.match(/b\.?\s?tech|b\.?\s?e\b|bca|mca|m\.?\s?tech|b\.?\s?sc|m\.?\s?sc|mba|bba|bachelor[^\n]{0,30}|master[^\n]{0,30}/i);p.degree=dg?dg[0].trim():"";
  let gy:any="";for(const l of lines){if(/b\.?\s?tech|b\.?\s?e\b|bachelor|bca|mca|m\.?\s?tech|b\.?\s?sc|university|college|institute/i.test(l)){const m=[...l.matchAll(/20[1-3]\d/g)].map((x:any)=>+x[0]);if(m.length)gy=Math.max(gy||0,...m)}}p.gradYear=gy||"";
  p.skills=[...detect(text)];
  p.roles=detectDomains(text,p.skills);
  p.highlights=lines.filter((l:string)=>l.length>45&&l.length<220&&/\d{2,}|%/.test(l)&&!/@|http|university|college|institute|b\.?tech|cgpa|school|class (x|1[02])|batch|\b20\d\d\s*[-–]\s*(20\d\d|present)/i.test(l)).slice(0,4).map((l:string)=>l.replace(/^[•\-*·\s]+/,"")).join("\n");
  return p;
}

export async function readCvFile(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  const name = file.name.toLowerCase();
  const head = new TextDecoder().decode(buf.slice(0, 5));
  if (name.endsWith(".pdf") || head === "%PDF-") {
    const { readPdf } = await import("./cv.pdf");
    return readPdf(buf);
  }
  if (name.endsWith(".docx")) {
    const mammoth: any = await import("mammoth/mammoth.browser");
    const r = await (mammoth.default || mammoth).extractRawText({ arrayBuffer: buf });
    return r.value as string;
  }
  return new TextDecoder().decode(buf);
}
