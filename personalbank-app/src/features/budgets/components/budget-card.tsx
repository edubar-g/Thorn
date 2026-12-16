import { Pencil } from 'lucide-react'
import { ProgressRing } from '../../../components/ui/progress-ring'
import { formatMoney } from '../../../utils/format'
import type { BudgetCategory } from '../types/budget.types'
import { BudgetIcon } from './budget-icon'

interface BudgetCardProps {
  budget: BudgetCategory
  spentAmount: number
  onEdit: (budget: BudgetCategory) => void
}

export function BudgetCard({ budget, spentAmount, onEdit }: BudgetCardProps) {
  const percentage =
    budget.limitAmount > 0 ? (spentAmount / budget.limitAmount) * 100 : 0
  const displayPercent = Math.round(percentage)
  const isOverBudget = percentage >= 100
  const isWarning = percentage >= 80 && percentage < 100

  const cardTone = isOverBudget
    ? 'border-rose-600/60 bg-rose-50/70 hover:bg-rose-50'
    : isWarning
      ? 'border-amber-500 bg-amber-500/10 hover:bg-amber-500/15'
      : 'border-slate-200 bg-slate-100 hover:bg-slate-200/70 hover:border-slate-300'

  const dividerTone = isOverBudget
    ? 'border-rose-200'
    : isWarning
      ? 'border-amber-500/30'
      : 'border-slate-200'

  return (
    <button
      type="button"
      onClick={() => onEdit(budget)}
      className={`group w-full h-full min-w-0 text-left rounded-xl border p-3 sm:p-4 transition-all active:scale-[0.98] cursor-pointer flex flex-col justify-between gap-2.5 sm:gap-3 ${cardTone}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <BudgetIcon value={budget.emoji} name={budget.name} />
          <h3 className="text-xs sm:text-sm font-semibold text-slate-900 truncate">
            {budget.name}
          </h3>
        </div>
        <Pencil className="hidden sm:block h-3.5 w-3.5 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 mt-0.5" />
      </div>

      <div className="space-y-1">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-[11px] text-slate-600">Tope</span>
          <span className="text-xs sm:text-sm font-semibold text-slate-900 tabular-nums truncate">
            {formatMoney(budget.limitAmount, budget.currency)}
          </span>
        </div>
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-[11px] text-slate-600">Gastado</span>
          <span
            className={`text-xs sm:text-sm font-semibold tabular-nums truncate ${
              isOverBudget
                ? 'text-rose-700'
                : isWarning
                  ? 'text-slate-800'
                  : 'text-slate-800'
            }`}
          >
            {formatMoney(spentAmount, budget.currency)}
          </span>
        </div>
      </div>

      <div
        className={`pt-2 border-t flex items-center justify-between gap-2 ${dividerTone}`}
      >
        <span
          className={`text-xs font-semibold tabular-nums ${
            isOverBudget
              ? 'text-rose-700'
              : isWarning
                ? 'text-amber-700'
                : 'text-slate-600'
          }`}
        >
          {displayPercent} %
        </span>
        <ProgressRing percentage={percentage} size={18} strokeWidth={2.5} />
      </div>
    </button>
  )
}
