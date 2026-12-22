type Mood = "happy" | "cheer" | "think" | "sleep";
export function Pip({ mood = "happy", size = 88 }: { mood?: Mood; size?: number }) {
  const ey = mood === "think" ? -2 : 0;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="Pip, the MatchPoint mascot">
      <defs><linearGradient id={"pg" + mood} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#FFC857" /><stop offset="1" stopColor="#FF8A3D" /></linearGradient></defs>
      <ellipse cx="50" cy="93" rx="22" ry="3.5" fill="#1a1100" opacity=".12" />
      <g stroke="#1a1100" strokeWidth="3" strokeLinejoin="round">
        <circle cx="50" cy="60" r="34" fill={`url(#pg${mood})`} />
        <g transform="translate(62 2) rotate(14)"><path d="M0 14 30 0 20 30 14 18z" fill="#fff" /><path d="M14 18 30 0 20 30z" fill="#dfe3f5" /></g>
      </g>
      <ellipse cx="27" cy="66" rx="5" ry="3.2" fill="#ff7a59" opacity=".45" /><ellipse cx="73" cy="66" rx="5" ry="3.2" fill="#ff7a59" opacity=".45" />
      {mood === "sleep" ? <path d="M32 56q5 4 10 0M58 56q5 4 10 0" fill="none" stroke="#1a1100" strokeWidth="3" strokeLinecap="round" /> : (
        <g><ellipse cx="37" cy={55 + ey} rx="4.6" ry="5.4" fill="#1a1100" /><ellipse cx="63" cy={55 + ey} rx="4.6" ry="5.4" fill="#1a1100" /><circle cx="38.6" cy={53 + ey} r="1.6" fill="#fff" /><circle cx="64.6" cy={53 + ey} r="1.6" fill="#fff" /></g>
      )}
      {mood === "cheer" ? <path d="M40 66q10 14 20 0z" fill="#7a1d00" stroke="#1a1100" strokeWidth="2.6" strokeLinejoin="round" />
        : mood === "think" ? <ellipse cx="50" cy="70" rx="3.2" ry="3.8" fill="#1a1100" />
        : mood === "sleep" ? <path d="M44 70q6 4 12 0" fill="none" stroke="#1a1100" strokeWidth="2.8" strokeLinecap="round" />
        : <path d="M40 66q10 11 20 0" fill="none" stroke="#1a1100" strokeWidth="3" strokeLinecap="round" />}
      {mood === "cheer" && <><path d="M10 30l2.4 6 6 2.4-6 2.4-2.4 6-2.4-6-6-2.4 6-2.4z" fill="#19c3ad" /><path d="M90 58l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#22c55e" /></>}
      {mood === "think" && <><circle cx="84" cy="52" r="10" fill="#fff" stroke="#c9ceea" strokeWidth="1.8" /><text x="84" y="57.5" textAnchor="middle" fontSize="15" fontWeight="800" fill="#0a8f7e">?</text></>}
    </svg>
  );
}
