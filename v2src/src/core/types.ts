export type JobType = "internship" | "full-time" | "part-time" | "contract" | "unknown";
export type Level = "intern" | "entry" | "mid" | "senior";
export type Mode = "remote" | "hybrid" | "onsite" | "unknown";

export interface RawJob {
  source: string;
  id?: string | number;
  title?: string;
  company?: string;
  url?: string;
  applyUrl?: string;
  location?: string;
  remote?: boolean | null;
  type?: string;
  level?: string;
  mode?: string;
  posted?: number | null;
  desc?: string;
  tags?: string[];
  salary?: string;
  direct?: boolean;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  remote: boolean | null;
  type: JobType;
  url: string;
  applyUrl: string;
  posted: number | null;
  desc: string;
  tags: string[];
  salary: string;
  source: string;
  direct: boolean;
  emails: string[];
  hint: string;
  tSk: Set<string>;
  sk: Set<string>;
  fam: string;
  level: Level;
  req: number;
  batches: number[];
  mode: Mode;
  restricted: boolean;
}

export interface Profile {
  name: string;
  email: string;
  phone: string;
  github: string;
  linkedin: string;
  degree: string;
  gradYear: string | number;
  expYears: number;
  skills: string[];
  roles: string[];
  highlights: string;
  cvName: string;
  pinned?: boolean;
}

export interface Prefs {
  levels: Level[];
  types: JobType[];
  modes: Mode[];
  locs: string;
  country: string;
  posted: number;
  minScore: number;
  hideMismatch: boolean;
  hideRestricted: boolean;
  hideApplied: boolean;
  hideScam: boolean;
  fieldOnly: boolean;
  via: "all" | "email" | "site";
  sort: "match" | "new";
  q: string;
  touched: boolean;
}

export interface Match {
  s: number;
  hit: string[];
  miss: string[];
  flags: [string, string][];
  mismatch: boolean;
}

export interface Ranked {
  j: Job;
  m: Match;
  loose?: boolean;
}

export type TrackStatus = "saved" | "applied" | "interview" | "offer" | "rejected";
export interface Tracked {
  status: TrackStatus;
  date?: number;
  job: Pick<Job, "id" | "title" | "company" | "url" | "applyUrl" | "location"> & { emails?: string[] };
}
