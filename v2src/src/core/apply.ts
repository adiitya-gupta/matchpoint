import type { Job, Match, Profile } from "./types";

export interface MailDraft { to: string; subject: string; body: string }

export function buildMail(j: Job, m: Match, P: Profile): MailDraft {
  const top = m.hit.filter((k) => P.skills.includes(k)).slice(0, 5);
  const edu = P.degree
    ? `I'm ${P.name || "a candidate"}${P.gradYear ? `, a ${P.degree} student (graduating ${P.gradYear})` : `, studying ${P.degree}`}.`
    : `I'm ${P.name || "a candidate"}.`;
  const lines = [
    `Hello ${j.company} team,`, "",
    `${edu} I'd like to apply for the ${j.title} role${j.type === "internship" ? "" : " (open to an internship or trainee track if that suits you better)"}.`, "",
  ];
  if (top.length) lines.push(`Skills from my CV that match this role: ${top.join(", ")}.`, "");
  const hl = (P.highlights || "").split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 3);
  if (hl.length) lines.push("A few things I've done:", ...hl.map((h) => "- " + h), "");
  lines.push("My CV is attached. I'm happy to do a short task or call.", "");
  if (P.github) lines.push("GitHub: https://" + P.github.replace(/^https?:\/\//, ""));
  if (P.linkedin) lines.push("LinkedIn: https://" + P.linkedin.replace(/^https?:\/\//, ""));
  lines.push("", "Thank you,", P.name, [P.phone, P.email].filter(Boolean).join(" | "));
  return { to: j.emails[0] || "", subject: `${j.title} application – ${P.name || ""}`.trim(), body: lines.join("\n") };
}

export const applyTarget = (j: Job) => j.applyUrl || j.url;

export function mailtoUrl(d: MailDraft, maxLen = 1900): { url: string; cut: boolean } {
  let b = d.body;
  let cut = false;
  const make = () => "mailto:" + encodeURIComponent(d.to) + "?subject=" + encodeURIComponent(d.subject) + "&body=" + encodeURIComponent(b);
  while (make().length > maxLen && b.length > 50) { b = b.slice(0, Math.floor(b.length * 0.85)); cut = true; }
  return { url: make(), cut };
}

export const gmailUrl = (d: MailDraft) =>
  "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(d.to) + "&su=" + encodeURIComponent(d.subject) + "&body=" + encodeURIComponent(d.body);

export const isMobile = () =>
  typeof navigator !== "undefined" && (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (matchMedia("(pointer:coarse)").matches && innerWidth < 820));

export const DAILY_MAX = 10;
