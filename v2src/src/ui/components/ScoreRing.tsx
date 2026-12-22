export const ringColor = (s: number) => (s >= 80 ? "#22c55e" : s >= 60 ? "#f59e0b" : "#94a3b8");
export function ScoreRing({ score, size = 52 }: { score: number; size?: number }) {
  return (<span className="ring" style={{ ["--s" as any]: score, ["--rc" as any]: ringColor(score), width: size, height: size }} aria-label={`${score}% match`}><b>{score}</b></span>);
}
