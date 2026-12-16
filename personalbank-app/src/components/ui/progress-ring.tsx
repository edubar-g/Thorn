interface ProgressRingProps {
  percentage: number
  size?: number
  strokeWidth?: number
  variant?: 'expense' | 'goal'
}

export function ProgressRing({
  percentage,
  size = 20,
  strokeWidth = 2.5,
  variant = 'expense',
}: ProgressRingProps) {
  const clamped = Math.min(100, Math.max(0, percentage))
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference - (clamped / 100) * circumference

  const strokeColor =
    variant === 'goal'
      ? 'text-emerald-600'
      : percentage >= 100
        ? 'text-rose-600'
        : percentage >= 80
          ? 'text-amber-500'
          : 'text-emerald-600'

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="-rotate-90 shrink-0"
      aria-hidden="true"
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        className="text-slate-200"
      />
      {clamped > 0 && (
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className={`${strokeColor} transition-all duration-300`}
        />
      )}
    </svg>
  )
}
