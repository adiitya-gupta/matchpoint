import type { Prefs, Profile, Level } from "./types";

export const DEFAULT_PROFILE: Profile = {
  name: "", email: "", phone: "", github: "", linkedin: "", degree: "", gradYear: "",
  expYears: 0, skills: [], roles: [], highlights: "", cvName: "",
};

export const DEFAULT_PREFS: Prefs = {
  levels: ["intern", "entry"],
  types: ["internship", "full-time", "part-time", "contract"],
  modes: ["remote", "hybrid", "onsite"],
  locs: "India, Remote",
  country: "India",
  posted: 60,
  minScore: 20,
  hideMismatch: true,
  hideRestricted: true,
  hideApplied: true,
  hideScam: true,
  fieldOnly: true,
  via: "all",
  sort: "match",
  q: "",
  touched: false,
};

export interface CareerStage { id: string; title: string; sub: string; levels: Level[]; years: number }
export const CAREER: CareerStage[] = [
  { id: "student", title: "Still studying", sub: "Looking for internships and first roles", levels: ["intern", "entry"], years: 0 },
  { id: "fresher", title: "Fresher", sub: "Graduated, 0–1 years of work", levels: ["intern", "entry"], years: 0 },
  { id: "early", title: "1–3 years", sub: "Some experience, ready for the next step", levels: ["entry", "mid"], years: 2 },
  { id: "mid", title: "3–6 years", sub: "Experienced professional", levels: ["mid", "senior"], years: 4 },
  { id: "senior", title: "6+ years", sub: "Senior roles and leadership", levels: ["mid", "senior"], years: 8 },
];
