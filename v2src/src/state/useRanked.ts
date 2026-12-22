import { useMemo } from "react";
import { useStore } from "./store";
import { hiddenReasons, rankJobs, type Ctx } from "../core/score";

export function useCtx(): Ctx {
  const profile = useStore((s) => s.profile), prefs = useStore((s) => s.prefs), skip = useStore((s) => s.skip), track = useStore((s) => s.track);
  return useMemo(() => ({ profile, prefs, skip, track }), [profile, prefs, skip, track]);
}

export function useRanked() {
  const jobs = useStore((s) => s.jobs);
  const ctx = useCtx();
  return useMemo(() => {
    const r = rankJobs(jobs, ctx);
    const email = r.ranked.filter((x) => x.j.emails.length).length;
    return { ...r, counts: { all: r.ranked.length, email, site: r.ranked.length - email }, ctx };
  }, [jobs, ctx]);
}

export function useHidden(all: ReturnType<typeof rankJobs>["all"], ctx: Ctx) {
  return useMemo(() => hiddenReasons(all, ctx), [all, ctx]);
}
