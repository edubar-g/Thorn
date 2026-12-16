import { useQuery } from '@tanstack/react-query'
import { Plus, Repeat } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Card } from '../../../components/ui/card'
import {
  SortableContainer,
  SortableItem,
} from '../../../components/ui/sortable-list'
import { useOrderedItems } from '../../../hooks/use-ordered-items'
import { formatMoney } from '../../../utils/format'
import {
  recurringExpensesQueryOptions,
  useCreateRecurringExpenseMutation,
  useDeleteRecurringExpenseMutation,
  useUpdateRecurringExpenseMutation,
} from '../api/recurring-api'
import type {
  RecurringExpense,
  RecurringExpenseInput,
  RecurringFrequency,
} from '../types/recurring.types'
import { resolveRecurringIcon } from '../utils/recurring-icons'
import { RecurringExpenseModal } from './recurring-expense-modal'

const FREQUENCY_LABELS: Record<RecurringFrequency, string> = {
  monthly: 'Mensual',
  quarterly: 'Trimestral',
  yearly: 'Anual',
  weekly: 'Semanal',
}

function toMonthlyAmount(expense: RecurringExpense): number {
  const amount = Number(expense.amount)
  switch (expense.frequency) {
    case 'weekly':
      return (amount * 52) / 12
    case 'quarterly':
      return amount / 3
    case 'yearly':
      return amount / 12
    case 'monthly':
    default:
      return amount
  }
}

interface RecurringExpensesPanelProps {
  currency?: string
}

export function RecurringExpensesPanel({
  currency = 'EUR',
}: RecurringExpensesPanelProps) {
  const [modalOpen, setModalOpen] = useState(false)
  const [editingExpense, setEditingExpense] = useState<RecurringExpense | null>(
    null,
  )

  const recurringQuery = useQuery(recurringExpensesQueryOptions())
  const createMutation = useCreateRecurringExpenseMutation()
  const updateMutation = useUpdateRecurringExpenseMutation()
  const deleteMutation = useDeleteRecurringExpenseMutation()

  const expenses = useMemo(
    () => recurringQuery.data ?? [],
    [recurringQuery.data],
  )
  const { orderedItems: orderedExpenses, saveOrder: saveExpensesOrder } =
    useOrderedItems('recurring-expenses', expenses)

  const monthlyTotal = useMemo(
    () => orderedExpenses.reduce((acc, item) => acc + toMonthlyAmount(item), 0),
    [orderedExpenses],
  )

  const handleSave = (input: RecurringExpenseInput, existingId?: string) => {
    if (existingId) {
      updateMutation.mutate({ id: existingId, input })
    } else {
      createMutation.mutate(input)
    }
  }

  return (
    <section className="space-y-2.5">
      <div className="flex items-center justify-between gap-2 px-0.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <Repeat className="h-4 w-4 text-rose-700 shrink-0" />
          <h2 className="text-xs font-semibold text-slate-900 truncate">
            Gastos recurrentes
          </h2>
        </div>
        {orderedExpenses.length > 0 && (
          <span className="text-xs font-semibold text-slate-900 tabular-nums shrink-0">
            {formatMoney(monthlyTotal, currency)} / mes
          </span>
        )}
      </div>

      {orderedExpenses.length > 0 && (
        <Card className="px-4 py-1">
          <SortableContainer
            items={orderedExpenses}
            layout="vertical"
            onReorder={saveExpensesOrder}
          >
            <div className="divide-y divide-slate-200">
              {orderedExpenses.map((expense) => {
                const Icon = resolveRecurringIcon(expense.emoji, expense.name)
                return (
                  <SortableItem key={expense.id} id={expense.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingExpense(expense)
                        setModalOpen(true)
                      }}
                      className="w-full text-left py-3 flex items-center justify-between gap-3 cursor-pointer transition-opacity active:opacity-75"
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <div className="h-9 w-9 rounded-xl bg-slate-100 border border-slate-200 text-slate-900 flex items-center justify-center shrink-0">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-slate-900 truncate">
                            {expense.name}
                          </p>
                          <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600">
                            <span>{FREQUENCY_LABELS[expense.frequency]}</span>
                            {expense.billingDay && (
                              <>
                                <span
                                  className="text-slate-400"
                                  aria-hidden="true"
                                >
                                  ·
                                </span>
                                <span className="tabular-nums">
                                  Día {expense.billingDay}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      <span className="text-sm font-semibold text-rose-700 tabular-nums shrink-0">
                        -{formatMoney(Number(expense.amount), expense.currency)}
                      </span>
                    </button>
                  </SortableItem>
                )
              })}
            </div>
          </SortableContainer>
        </Card>
      )}

      <button
        type="button"
        onClick={() => {
          setEditingExpense(null)
          setModalOpen(true)
        }}
        className="w-full rounded-xl border border-dashed border-slate-200 bg-slate-50 hover:border-slate-900 hover:bg-slate-100 py-2.5 px-3 flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
      >
        <Plus className="h-4 w-4" />
        <span>Nuevo gasto recurrente</span>
      </button>

      <RecurringExpenseModal
        open={modalOpen}
        initialExpense={editingExpense}
        currency={currency}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        onDelete={(id) => deleteMutation.mutate(id)}
      />
    </section>
  )
}
