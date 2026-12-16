import { ArrowRight, Tag } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { BankLogo } from '../../../components/ui/bank-logo'
import { Card } from '../../../components/ui/card'
import { formatShortDay, formatSignedMoney } from '../../../utils/format'
import { resolveBudgetIconOption } from '../../budgets/utils/budget-icons'
import { CategoryPickerModal } from '../../transactions/components/category-picker-modal'

export interface RecentExpenseItem {
  key: string
  title: string
  date: string
  signedAmount: number
  currency: string
  accountName?: string | null
  bankName?: string | null
}

export interface ExpenseCategoryOption {
  id: string
  emoji: string
  name: string
}

interface RecentExpensesCardProps {
  expenses: RecentExpenseItem[]
  categories: ExpenseCategoryOption[]
  assignments: Record<string, string>
  monthLabel: string
  viewAllTo: string
  onAssignCategory: (txKey: string, budgetId: string | null) => void
}

export function RecentExpensesCard({
  expenses,
  categories,
  assignments,
  monthLabel,
  viewAllTo,
  onAssignCategory,
}: RecentExpensesCardProps) {
  const [pickerTarget, setPickerTarget] = useState<{
    txKey: string
    title: string
  } | null>(null)

  const categoryById = useMemo(
    () => new Map(categories.map((cat) => [cat.id, cat])),
    [categories],
  )

  const activePickerBudgetId = pickerTarget
    ? categoryById.has(assignments[pickerTarget.txKey] ?? '')
      ? (assignments[pickerTarget.txKey] ?? null)
      : null
    : null

  return (
    <Card className="px-4 py-2 sm:px-5 sm:py-2.5">
      {expenses.length === 0 ? (
        <p className="text-xs sm:text-sm text-slate-500 py-5 text-center">
          No hay gastos registrados en {monthLabel.toLowerCase()}.
        </p>
      ) : (
        <ul className="divide-y divide-slate-200">
          {expenses.map((expense) => {
            const assignedId = assignments[expense.key]
            const assignedCategory = assignedId
              ? categoryById.get(assignedId)
              : undefined
            const AssignedIcon = assignedCategory
              ? resolveBudgetIconOption(
                  assignedCategory.emoji,
                  assignedCategory.name,
                ).icon
              : null
            const accountLabel = expense.accountName || expense.bankName
            const shortDate = expense.date ? formatShortDay(expense.date) : ''

            return (
              <li
                key={expense.key}
                className="py-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <BankLogo
                    bankName={expense.bankName || expense.accountName}
                    isDebit
                    size="md"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {expense.title}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-medium text-slate-600 mt-0.5">
                      {(accountLabel || shortDate) && (
                        <span className="tabular-nums truncate">
                          {[accountLabel, shortDate].filter(Boolean).join(' · ')}
                        </span>
                      )}
                      <span className="text-slate-400" aria-hidden="true">
                        ·
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setPickerTarget({
                            txKey: expense.key,
                            title: expense.title,
                          })
                        }
                        className={`inline-flex items-center gap-1 transition-colors cursor-pointer ${
                          assignedCategory
                            ? 'text-slate-600 hover:text-slate-900'
                            : 'text-slate-500 hover:text-slate-900'
                        }`}
                      >
                        {AssignedIcon ? (
                          <AssignedIcon className="h-3 w-3 shrink-0" />
                        ) : (
                          <Tag className="h-3 w-3 shrink-0" />
                        )}
                        <span className="truncate">
                          {assignedCategory ? assignedCategory.name : 'Asignar'}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>

                <span className="text-sm font-semibold text-rose-700 tabular-nums shrink-0 whitespace-nowrap">
                  {formatSignedMoney(expense.signedAmount, expense.currency)}
                </span>
              </li>
            )
          })}
        </ul>
      )}

      <div className="pt-2.5 pb-1 border-t border-slate-200 flex justify-end">
        <Link
          to={viewAllTo}
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
        >
          Ver todos
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <CategoryPickerModal
        open={Boolean(pickerTarget)}
        transactionTitle={pickerTarget?.title ?? ''}
        categories={categories}
        selectedBudgetId={activePickerBudgetId}
        onSelect={(budgetId) => {
          if (pickerTarget) {
            onAssignCategory(pickerTarget.txKey, budgetId)
          }
        }}
        onClose={() => setPickerTarget(null)}
      />
    </Card>
  )
}
