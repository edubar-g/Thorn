import { useId, useMemo } from 'react'
import { formatMoney } from '../../../utils/format'
import { toIsoDate } from '../utils/billing-cycle.utils'
import type { DailySeriesPoint } from '../utils/dashboard.utils'

interface RemainingBalanceHeroProps {
  limitAmount: number | null
  remainingAmount: number | null
  currency: string
  dailySeries: DailySeriesPoint[]
  isCurrentMonth: boolean
  onAction: () => void
}

interface SparklineGeometry {
  linePath: string
  areaPath: string
  endX: number
  endY: number
}

const FALLBACK_LINE =
  'M 8 36 C 72 36, 128 42, 184 44 C 232 46, 268 48, 304 52'
const FALLBACK_AREA = `${FALLBACK_LINE} L 304 96 L 8 96 Z`

function buildSmoothSparkline(
  dailySeries: DailySeriesPoint[],
  limitAmount: number | null,
  isCurrentMonth: boolean,
): SparklineGeometry {
  if (limitAmount === null || dailySeries.length === 0) {
    return {
      linePath: FALLBACK_LINE,
      areaPath: FALLBACK_AREA,
      endX: 304,
      endY: 52,
    }
  }

  const todayIso = toIsoDate(new Date())
  const elapsedCount = dailySeries.filter((point) => point.date <= todayIso).length
  const sliceEnd = isCurrentMonth
    ? Math.min(dailySeries.length, Math.max(2, elapsedCount))
    : dailySeries.length
  const pointsSlice = dailySeries.slice(0, sliceEnd)

  // Sample to ~12-16 evenly spaced points max so the watermark curve stays silky smooth
  const step = Math.max(1, Math.floor(pointsSlice.length / 12))
  const values: number[] = []
  let running = limitAmount
  for (let i = 0; i < pointsSlice.length; i += 1) {
    running -= pointsSlice[i].expenses
    if (i === 0 || i === pointsSlice.length - 1 || i % step === 0) {
      values.push(running)
    }
  }

  if (values.length < 2) {
    values.push(running)
  }

  const minVal = Math.min(...values)
  const maxVal = Math.max(limitAmount, ...values)
  const range = maxVal - minVal

  const xStart = 8
  const xEnd = 304
  const yTop = 18
  const yBottom = 74

  const coords = values.map((val, idx) => {
    const x =
      xStart + ((xEnd - xStart) * idx) / Math.max(1, values.length - 1)
    const y =
      range > 0.01
        ? yTop + ((maxVal - val) / range) * (yBottom - yTop)
        : 38
    return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) }
  })

  // Midpoint quadratic Bezier smoothing
  let linePath = `M ${coords[0].x} ${coords[0].y}`
  for (let i = 1; i < coords.length - 1; i += 1) {
    const midX = Number(((coords[i].x + coords[i + 1].x) / 2).toFixed(1))
    const midY = Number(((coords[i].y + coords[i + 1].y) / 2).toFixed(1))
    linePath += ` Q ${coords[i].x} ${coords[i].y}, ${midX} ${midY}`
  }
  const last = coords[coords.length - 1]
  linePath += ` T ${last.x} ${last.y}`

  const areaPath = `${linePath} L ${last.x} 96 L ${xStart} 96 Z`

  return {
    linePath,
    areaPath,
    endX: last.x,
    endY: last.y,
  }
}

interface SparklineTheme {
  color: string
  strokeOpacity: number
  dotOpacity: number
  fillOpacity: number
}

function resolveSparklineTheme(
  hasLimit: boolean,
  remainingAmount: number | null,
  remainingRatio: number,
): SparklineTheme {
  if (!hasLimit || remainingAmount === null) {
    return {
      color: 'rgb(15, 23, 42)',
      strokeOpacity: 0.08,
      dotOpacity: 0,
      fillOpacity: 0.05,
    }
  }
  if (remainingAmount < 0) {
    return {
      color: 'rgb(190, 18, 60)',
      strokeOpacity: 0.28,
      dotOpacity: 0.45,
      fillOpacity: 0.11,
    }
  }
  if (remainingRatio >= 0.5) {
    return {
      color: 'rgb(4, 120, 87)',
      strokeOpacity: 0.26,
      dotOpacity: 0.45,
      fillOpacity: 0.1,
    }
  }
  if (remainingRatio >= 0.1) {
    return {
      color: 'rgb(180, 83, 9)',
      strokeOpacity: 0.28,
      dotOpacity: 0.45,
      fillOpacity: 0.11,
    }
  }
  return {
    color: 'rgb(15, 23, 42)',
    strokeOpacity: 0.16,
    dotOpacity: 0.28,
    fillOpacity: 0.08,
  }
}

export function RemainingBalanceHero({
  limitAmount,
  remainingAmount,
  currency,
  dailySeries,
  isCurrentMonth,
  onAction,
}: RemainingBalanceHeroProps) {
  const gradientId = useId()
  const hasLimit = limitAmount !== null && remainingAmount !== null
  const remainingRatio =
    hasLimit && limitAmount > 0 ? remainingAmount / limitAmount : 0

  const isExceeded = hasLimit && remainingAmount < 0
  const isWarning = hasLimit && !isExceeded && remainingRatio <= 0.2

  const valueTone = !hasLimit
    ? 'text-slate-400'
    : isExceeded
      ? 'text-rose-700'
      : isWarning
        ? 'text-amber-700'
        : 'text-slate-900'

  const sparkTheme = resolveSparklineTheme(
    hasLimit,
    remainingAmount,
    remainingRatio,
  )

  const sparkline = useMemo(
    () => buildSmoothSparkline(dailySeries, limitAmount, isCurrentMonth),
    [dailySeries, limitAmount, isCurrentMonth],
  )

  return (
    <section className="relative py-10 sm:py-12 flex flex-col items-center text-center overflow-hidden">
      <svg
        viewBox="0 0 320 96"
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 w-full h-32 sm:h-36"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0%"
              stopColor={sparkTheme.color}
              stopOpacity={sparkTheme.fillOpacity}
            />
            <stop offset="100%" stopColor={sparkTheme.color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={sparkline.areaPath} fill={`url(#${gradientId})`} />
        <path
          d={sparkline.linePath}
          fill="none"
          stroke={sparkTheme.color}
          strokeOpacity={sparkTheme.strokeOpacity}
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        {hasLimit && (
          <circle
            cx={sparkline.endX}
            cy={sparkline.endY}
            r="3"
            fill={sparkTheme.color}
            fillOpacity={sparkTheme.dotOpacity}
          />
        )}
      </svg>

      <button
        type="button"
        onClick={onAction}
        title={
          hasLimit
            ? 'Calculado según tus presupuestos del mes · Pulsa para ver Presupuestos'
            : 'Pulsa para crear tu primer presupuesto del mes'
        }
        className="relative z-10 flex flex-col items-center gap-1.5 rounded-2xl px-6 py-2.5 transition-transform duration-150 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900/30"
      >
        <span className="text-xs font-semibold text-slate-600">
          Saldo restante
        </span>
        <span
          className={`font-bold tracking-tight tabular-nums whitespace-nowrap ${
            hasLimit ? 'text-4xl sm:text-5xl' : 'text-2xl sm:text-3xl'
          } ${valueTone}`}
        >
          {hasLimit ? formatMoney(remainingAmount, currency) : 'Sin presupuestos'}
        </span>
      </button>
    </section>
  )
}
