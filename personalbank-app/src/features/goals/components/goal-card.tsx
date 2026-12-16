import { Landmark } from 'lucide-react'
import { ProgressRing } from '../../../components/ui/progress-ring'
import { formatMoney } from '../../../utils/format'
import type { SavingsGoal } from '../types/goal.types'
import { resolveGoalIconOption } from '../utils/goal-icons'

interface GoalCardProps {
  goal: SavingsGoal
  effectiveCurrentAmount: number
  effectiveCurrency: string
  linkedAccountLabel?: string | null
  onEdit: (goal: SavingsGoal) => void
}

function formatGoalPercent(percentage: number): string {
  const rounded = Math.round(percentage * 10) / 10
  return new Intl.NumberFormat('es-ES', {
    maximumFractionDigits: rounded % 1 === 0 ? 0 : 1,
  }).format(rounded)
}

export function GoalCard({
  goal,
  effectiveCurrentAmount,
  effectiveCurrency,
  linkedAccountLabel,
  onEdit,
}: GoalCardProps) {
  const percentage =
    goal.targetAmount > 0
      ? (effectiveCurrentAmount / goal.targetAmount) * 100
      : 0
  const isStrongProgress = percentage >= 50
  const iconOption = resolveGoalIconOption(goal.emoji, goal.name)
  const Icon = iconOption.icon

  return (
    <button
      type="button"
      onClick={() => onEdit(goal)}
      className="group w-full text-left rounded-2xl border border-slate-200 account-card-sheen hover:border-slate-300 p-4 transition-all active:scale-[0.99] cursor-pointer space-y-2.5"
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div className="h-9 w-9 rounded-xl bg-white border border-slate-200 text-slate-900 flex items-center justify-center shrink-0">
            <Icon className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-semibold text-slate-900 truncate">
              {goal.name}
            </h3>
            {linkedAccountLabel ? (
              <div className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 mt-0.5 max-w-full">
                <Landmark className="h-3 w-3 shrink-0" />
                <span className="tabular-nums truncate">
                  {linkedAccountLabel}
                </span>
              </div>
            ) : (
              <p className="text-[11px] font-medium text-slate-500 mt-0.5 truncate">
                {goal.targetDate || 'Sin cuenta vinculada'}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span
            className={`text-xs font-semibold tabular-nums ${
              isStrongProgress ? 'text-emerald-700' : 'text-slate-600'
            }`}
          >
            {formatGoalPercent(percentage)} %
          </span>
          <ProgressRing
            percentage={percentage}
            size={20}
            strokeWidth={2.5}
            variant="goal"
          />
        </div>
      </div>

      <div className="pt-0.5 flex items-baseline justify-between gap-2">
        <p className="text-sm font-semibold text-slate-900 tabular-nums">
          {formatMoney(effectiveCurrentAmount, effectiveCurrency)}
        </p>
        <span className="text-[11px] font-medium text-slate-600 tabular-nums">
          de {formatMoney(goal.targetAmount, effectiveCurrency)}
          {linkedAccountLabel && goal.targetDate ? ` · ${goal.targetDate}` : ''}
        </span>
      </div>
    </button>
  )
}
