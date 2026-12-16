import { resolveBudgetIconOption } from '../utils/budget-icons'

interface BudgetIconProps {
  value?: string | null
  name?: string
  size?: 'sm' | 'md'
}

export function BudgetIcon({ value, name, size = 'sm' }: BudgetIconProps) {
  const option = resolveBudgetIconOption(value, name)
  const Icon = option.icon

  const boxClass =
    size === 'md'
      ? 'h-8 w-8 rounded-xl'
      : 'h-6 w-6 sm:h-7 sm:w-7 rounded-lg'
  const iconClass =
    size === 'md'
      ? 'h-4 w-4'
      : 'h-3.5 w-3.5 sm:h-4 sm:w-4'

  return (
    <span
      className={`${boxClass} bg-white border border-slate-200 text-slate-900 inline-flex items-center justify-center shrink-0`}
      aria-hidden="true"
    >
      <Icon className={iconClass} strokeWidth={1.9} />
    </span>
  )
}
