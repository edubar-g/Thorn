import { Check, Tag } from 'lucide-react'
import { BottomSheetModal } from '../../../components/ui/bottom-sheet-modal'
import { BudgetIcon } from '../../budgets/components/budget-icon'

export interface CategoryPickerOption {
  id: string
  emoji: string
  name: string
}

interface CategoryPickerModalProps {
  open: boolean
  transactionTitle: string
  categories: CategoryPickerOption[]
  selectedBudgetId: string | null
  onSelect: (budgetId: string | null) => void
  onClose: () => void
}

export function CategoryPickerModal({
  open,
  transactionTitle,
  categories,
  selectedBudgetId,
  onSelect,
  onClose,
}: CategoryPickerModalProps) {
  return (
    <BottomSheetModal
      open={open}
      title="Categoría"
      subtitle={transactionTitle}
      onClose={onClose}
    >
      <div className="space-y-1.5">
        <button
          type="button"
          onClick={() => {
            onSelect(null)
            onClose()
          }}
          className={`w-full rounded-xl px-3 py-2.5 flex items-center justify-between gap-3 text-left border transition-colors cursor-pointer ${
            selectedBudgetId === null
              ? 'border-slate-900 bg-slate-100 text-slate-900'
              : 'border-transparent hover:bg-slate-50 text-slate-600'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="h-7 w-7 rounded-lg bg-white border border-slate-200 text-slate-500 inline-flex items-center justify-center shrink-0">
              <Tag className="h-3.5 w-3.5" strokeWidth={1.9} />
            </span>
            <span className="text-xs font-semibold truncate">
              Sin categoría
            </span>
          </div>
          {selectedBudgetId === null && (
            <Check className="h-4 w-4 text-slate-900 shrink-0" />
          )}
        </button>

        {categories.length === 0 ? (
          <p className="text-xs text-slate-500 text-center py-4">
            Aún no tienes presupuestos creados.
          </p>
        ) : (
          categories.map((cat) => {
            const isSelected = selectedBudgetId === cat.id
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  onSelect(cat.id)
                  onClose()
                }}
                className={`w-full rounded-xl px-3 py-2.5 flex items-center justify-between gap-3 text-left border transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-slate-900 bg-slate-100 text-slate-900'
                    : 'border-transparent hover:bg-slate-50 text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <BudgetIcon value={cat.emoji} name={cat.name} />
                  <span className="text-xs font-semibold truncate">
                    {cat.name}
                  </span>
                </div>
                {isSelected && (
                  <Check className="h-4 w-4 text-slate-900 shrink-0" />
                )}
              </button>
            )
          })
        )}
      </div>
    </BottomSheetModal>
  )
}
