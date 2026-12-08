export function Walkway({ y = 0, className }: { y?: number; className?: string }) {
  return (
    <svg className={className} y={y} width="100%" height={66} focusable="false" aria-hidden="true">
      <line x2="100%" y1={2} y2={2} stroke="#c9a03a" strokeWidth={4} />
      <line x2="100%" y1={23} y2={23} stroke="#c9a03a" strokeWidth={2} strokeOpacity={0.7} />
      <line
        x1={8.5}
        x2="100%"
        y1={23}
        y2={23}
        stroke="#c9a03a"
        strokeWidth={46}
        strokeDasharray="3 37"
      />
      <rect y={46} width="100%" height={12} fill="url(#mach-brass-h)" />
      <rect y={58} width="100%" height={8} fill="url(#mach-danger)" opacity={0.8} />
    </svg>
  )
}
