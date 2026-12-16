import { ChevronLeft, ChevronRight } from 'lucide-react'

interface MonthSelectorProps {
  label: string
  shortLabel: string
  isCurrentMonth: boolean
  variant?: 'default' | 'floating'
  onPrev: () => void
  onNext: () => void
  onResetCurrent: () => void
}

export function MonthSelector({
  label,
  shortLabel,
  isCurrentMonth,
  variant = 'default',
  onPrev,
  onNext,
  onResetCurrent,
}: MonthSelectorProps) {
  if (variant === 'floating') {
    return (
      <div
        className={`h-9 inline-flex items-center justify-between gap-0.5 rounded-full px-1 transition-colors duration-150 ${
          isCurrentMonth
            ? 'frosted-glass-bubble text-slate-900'
            : 'bg-slate-900 border border-slate-900 text-white shadow-md'
        }`}
      >
        <button
          type="button"
          onClick={onPrev}
          aria-label="Mes anterior"
          className={`h-7 w-7 rounded-full inline-flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
            isCurrentMonth
              ? 'text-slate-600 hover:text-slate-900 active:bg-slate-200/70'
              : 'text-white/75 hover:text-white active:bg-white/15'
          }`}
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={!isCurrentMonth ? onResetCurrent : undefined}
          disabled={isCurrentMonth}
          title={!isCurrentMonth ? 'Volver al mes actual' : label}
          className={`px-2 text-xs font-semibold tracking-tight text-center tabular-nums inline-flex items-center justify-center whitespace-nowrap ${
            isCurrentMonth
              ? 'text-slate-900 cursor-default'
              : 'text-white cursor-pointer'
          }`}
        >
          <span>{shortLabel}</span>
        </button>

        <button
          type="button"
          onClick={onNext}
          aria-label="Mes siguiente"
          className={`h-7 w-7 rounded-full inline-flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
            isCurrentMonth
              ? 'text-slate-600 hover:text-slate-900 active:bg-slate-200/70'
              : 'text-white/75 hover:text-white active:bg-white/15'
          }`}
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    )
  }

  return (
    <div
      className={`inline-flex items-center gap-0.5 sm:gap-1 rounded-lg sm:rounded-xl border p-0.5 sm:p-1 shrink-0 transition-colors duration-150 ${
        isCurrentMonth
          ? 'border-slate-200 bg-white text-slate-900'
          : 'border-slate-900 bg-slate-900 text-white'
      }`}
    >
      <button
        type="button"
        onClick={onPrev}
        aria-label="Mes anterior"
        className={`p-1.5 sm:p-2 rounded-md sm:rounded-lg transition-colors cursor-pointer ${
          isCurrentMonth
            ? 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
            : 'text-white/75 hover:text-white hover:bg-white/10'
        }`}
      >
        <ChevronLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
      </button>

      <button
        type="button"
        onClick={!isCurrentMonth ? onResetCurrent : undefined}
        disabled={isCurrentMonth}
        title={!isCurrentMonth ? 'Volver al mes actual' : label}
        className={`px-1.5 sm:px-3 text-xs sm:text-sm font-medium text-center tabular-nums sm:min-w-36 ${
          isCurrentMonth
            ? 'text-slate-900 cursor-default'
            : 'text-white cursor-pointer sm:cursor-default'
        }`}
      >
        <span className="sm:hidden">{shortLabel}</span>
        <span className="hidden sm:inline">{label}</span>
      </button>

      <button
        type="button"
        onClick={onNext}
        aria-label="Mes siguiente"
        className={`p-1.5 sm:p-2 rounded-md sm:rounded-lg transition-colors cursor-pointer ${
          isCurrentMonth
            ? 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
            : 'text-white/75 hover:text-white hover:bg-white/10'
        }`}
      >
        <ChevronRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
      </button>

      {!isCurrentMonth && (
        <button
          type="button"
          onClick={onResetCurrent}
          className="hidden sm:inline-flex ml-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-white bg-white/15 hover:bg-white/25 transition-colors cursor-pointer"
        >
          Actual
        </button>
      )}
    </div>
  )
}
