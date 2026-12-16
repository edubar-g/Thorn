import { useQuery } from '@tanstack/react-query'
import { Plus, Target } from 'lucide-react'
import { useMemo, useState } from 'react'
import {
  SortableContainer,
  SortableItem,
} from '../../../components/ui/sortable-list'
import { useOrderedItems } from '../../../hooks/use-ordered-items'
import { formatMoney } from '../../../utils/format'
import {
  goalsQueryOptions,
  useCreateGoalMutation,
  useDeleteGoalMutation,
  useUpdateGoalMutation,
} from '../api/goals-api'
import type {
  GoalAccountOption,
  SavingsGoal,
  SavingsGoalInput,
} from '../types/goal.types'
import { GoalCard } from './goal-card'
import { GoalFormModal } from './goal-form-modal'

interface GoalsPanelProps {
  accounts: GoalAccountOption[]
  currency?: string
}

export function GoalsPanel({ accounts, currency = 'EUR' }: GoalsPanelProps) {
  const [modalOpen, setModalOpen] = useState(false)
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null)

  const goalsQuery = useQuery(goalsQueryOptions())
  const createMutation = useCreateGoalMutation()
  const updateMutation = useUpdateGoalMutation()
  const deleteMutation = useDeleteGoalMutation()

  const goals = useMemo(() => goalsQuery.data ?? [], [goalsQuery.data])
  const { orderedItems: orderedGoals, saveOrder: saveGoalsOrder } =
    useOrderedItems('goals', goals)

  const accountsById = useMemo(
    () => new Map(accounts.map((acc) => [acc.id, acc])),
    [accounts],
  )

  const totalSaved = useMemo(
    () =>
      orderedGoals.reduce((acc, goal) => {
        const linked = goal.linkedAccountId
          ? accountsById.get(goal.linkedAccountId)
          : undefined
        const amount = linked
          ? Math.max(0, linked.balance)
          : Number(goal.effectiveCurrentAmount ?? goal.currentAmount ?? 0)
        return acc + amount
      }, 0),
    [orderedGoals, accountsById],
  )

  const handleOpenCreate = () => {
    setEditingGoal(null)
    setModalOpen(true)
  }

  const handleOpenEdit = (goal: SavingsGoal) => {
    setEditingGoal(goal)
    setModalOpen(true)
  }

  const handleSave = (input: SavingsGoalInput, existingId?: string) => {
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
          <Target className="h-4 w-4 text-slate-900 shrink-0" />
          <h2 className="text-xs font-semibold text-slate-900 truncate">
            Metas
          </h2>
        </div>
        {orderedGoals.length > 0 && (
          <span className="text-[11px] font-medium text-slate-600 tabular-nums shrink-0">
            {formatMoney(totalSaved, currency)} ahorrados
          </span>
        )}
      </div>

      {orderedGoals.length > 0 && (
        <SortableContainer
          items={orderedGoals}
          layout="vertical"
          onReorder={saveGoalsOrder}
        >
          <div className="space-y-2.5">
            {orderedGoals.map((goal) => {
              const linked = goal.linkedAccountId
                ? accountsById.get(goal.linkedAccountId)
                : undefined
              const effectiveCurrentAmount = linked
                ? Math.max(0, linked.balance)
                : Number(goal.effectiveCurrentAmount ?? goal.currentAmount ?? 0)
              const effectiveCurrency =
                linked?.currency ?? goal.currency ?? currency

              return (
                <SortableItem key={goal.id} id={goal.id}>
                  <GoalCard
                    goal={goal}
                    effectiveCurrentAmount={effectiveCurrentAmount}
                    effectiveCurrency={effectiveCurrency}
                    linkedAccountLabel={
                      linked?.label ?? goal.linkedAccountLabel ?? null
                    }
                    onEdit={handleOpenEdit}
                  />
                </SortableItem>
              )
            })}
          </div>
        </SortableContainer>
      )}

      <button
        type="button"
        onClick={handleOpenCreate}
        className="w-full rounded-xl border border-dashed border-slate-200 bg-slate-50 hover:border-slate-900 hover:bg-slate-100 py-2.5 px-3 flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
      >
        <Plus className="h-4 w-4" />
        <span>Nueva meta</span>
      </button>

      <GoalFormModal
        open={modalOpen}
        initialGoal={editingGoal}
        accounts={accounts}
        currency={currency}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        onDelete={(id) => deleteMutation.mutate(id)}
      />
    </section>
  )
}
