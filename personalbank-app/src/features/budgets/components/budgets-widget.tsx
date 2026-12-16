import { useQuery } from '@tanstack/react-query'
import { Plus } from 'lucide-react'
import { useImperativeHandle, useMemo, useRef, useState, type Ref } from 'react'
import { Card } from '../../../components/ui/card'
import {
  SortableContainer,
  SortableItem,
} from '../../../components/ui/sortable-list'
import { useOrderedItems } from '../../../hooks/use-ordered-items'
import {
  budgetsQueryOptions,
  useCreateBudgetMutation,
  useDeleteBudgetMutation,
  useUpdateBudgetMutation,
} from '../api/budgets-api'
import type { BudgetCategory, BudgetCategoryInput } from '../types/budget.types'
import { BudgetCard } from './budget-card'
import { BudgetFormModal } from './budget-form-modal'

export interface BudgetsWidgetHandle {
  openCreate: () => void
  scrollIntoView: () => void
}

interface BudgetsWidgetProps {
  ref?: Ref<BudgetsWidgetHandle>
  dateFrom?: string
  dateTo?: string
  month?: string
  currency?: string
}

export function BudgetsWidget({
  ref,
  dateFrom,
  dateTo,
  month: explicitMonth,
  currency = 'EUR',
}: BudgetsWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingBudget, setEditingBudget] = useState<BudgetCategory | null>(null)

  const month =
    explicitMonth ??
    (dateTo ? dateTo.slice(0, 7) : dateFrom ? dateFrom.slice(0, 7) : undefined)
  const budgetsQuery = useQuery(budgetsQueryOptions(dateFrom, dateTo, month))
  const createMutation = useCreateBudgetMutation()
  const updateMutation = useUpdateBudgetMutation()
  const deleteMutation = useDeleteBudgetMutation()

  const budgets = useMemo(() => budgetsQuery.data ?? [], [budgetsQuery.data])
  const { orderedItems: orderedBudgets, saveOrder: saveBudgetsOrder } =
    useOrderedItems('budgets', budgets)

  useImperativeHandle(ref, () => ({
    openCreate: () => {
      setEditingBudget(null)
      setModalOpen(true)
    },
    scrollIntoView: () => {
      containerRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      })
    },
  }))

  const handleOpenCreate = () => {
    setEditingBudget(null)
    setModalOpen(true)
  }

  const handleOpenEdit = (budget: BudgetCategory) => {
    setEditingBudget(budget)
    setModalOpen(true)
  }

  const handleSave = (input: BudgetCategoryInput, existingId?: string) => {
    if (existingId) {
      updateMutation.mutate({ id: existingId, input, month })
    } else {
      createMutation.mutate({ input, month })
    }
  }

  const handleDelete = (id: string) => {
    deleteMutation.mutate({ id, month })
  }

  return (
    <div ref={containerRef}>
      <Card className="p-3.5 sm:p-5 space-y-2.5 sm:space-y-3">
        {orderedBudgets.length > 0 && (
          <SortableContainer
            items={orderedBudgets}
            layout="grid"
            onReorder={saveBudgetsOrder}
          >
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6 auto-rows-fr gap-2 sm:gap-3">
              {orderedBudgets.map((budget) => (
                <SortableItem
                  key={budget.id}
                  id={budget.id}
                  className="h-full min-w-0"
                >
                  <BudgetCard
                    budget={budget}
                    spentAmount={Number(budget.spentAmount ?? 0)}
                    onEdit={handleOpenEdit}
                  />
                </SortableItem>
              ))}
            </div>
          </SortableContainer>
        )}

        <button
          type="button"
          onClick={handleOpenCreate}
          className="w-full rounded-xl border border-dashed border-slate-200 bg-slate-50 py-2.5 px-3 flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-600 hover:border-slate-900 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Nuevo presupuesto</span>
        </button>

        <BudgetFormModal
          open={modalOpen}
          initialBudget={editingBudget}
          currency={currency}
          onClose={() => setModalOpen(false)}
          onSave={handleSave}
          onDelete={handleDelete}
        />
      </Card>
    </div>
  )
}
