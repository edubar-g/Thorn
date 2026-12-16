import { Trash2, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { createPortal } from 'react-dom'
import { useBackHandler } from '../../../lib/back-handler'
import { useScrollLock } from '../../../lib/scroll-lock'
import type { BudgetCategory, BudgetCategoryInput } from '../types/budget.types'
import {
  BUDGET_ICON_OPTIONS,
  resolveBudgetIconKey,
  resolveBudgetIconOption,
} from '../utils/budget-icons'

interface BudgetFormModalProps {
  open: boolean
  initialBudget: BudgetCategory | null
  currency?: string
  onClose: () => void
  onSave: (input: BudgetCategoryInput, existingId?: string) => void
  onDelete?: (id: string) => void
}

function BudgetFormContent({
  initialBudget,
  currency,
  onClose,
  onSave,
  onDelete,
}: Omit<BudgetFormModalProps, 'open'>) {
  useBackHandler(true, onClose)
  useScrollLock(true)

  const [name, setName] = useState(initialBudget?.name ?? '')
  const [iconKey, setIconKey] = useState(() =>
    resolveBudgetIconKey(initialBudget?.emoji, initialBudget?.name),
  )
  const [limitAmount, setLimitAmount] = useState(
    initialBudget ? String(initialBudget.limitAmount) : '',
  )

  const selectedOption = resolveBudgetIconOption(iconKey, name)
  const SelectedIcon = selectedOption.icon

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const parsedLimit = Number(limitAmount.replace(',', '.'))
    if (!name.trim() || !Number.isFinite(parsedLimit) || parsedLimit <= 0) {
      return
    }
    onSave(
      {
        name: name.trim(),
        emoji: iconKey,
        limitAmount: parsedLimit,
        currency: initialBudget?.currency ?? currency ?? 'EUR',
      },
      initialBudget?.id,
    )
    onClose()
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/40 backdrop-blur-sm p-0 sm:p-4 touch-none overscroll-none"
      role="dialog"
      aria-modal="true"
      aria-labelledby="budget-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md max-h-[90vh] overflow-y-auto overscroll-contain touch-pan-y rounded-t-3xl sm:rounded-2xl border border-slate-200 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2
            id="budget-modal-title"
            className="text-base font-semibold text-slate-900"
          >
            {initialBudget ? 'Editar presupuesto' : 'Nuevo presupuesto'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="block text-xs font-medium text-slate-700">
                Icono
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                <SelectedIcon className="h-3.5 w-3.5 text-slate-900" strokeWidth={2} />
                {selectedOption.label}
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {BUDGET_ICON_OPTIONS.map((option) => {
                const Icon = option.icon
                const isSelected = iconKey === option.key
                return (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => setIconKey(option.key)}
                    aria-label={option.label}
                    title={option.label}
                    className={`h-10 rounded-xl flex items-center justify-center border transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="h-4.5 w-4.5" strokeWidth={1.9} />
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="budget-name"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Categoría / Texto
            </label>
            <input
              id="budget-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Vivienda, Alimentación, Ocio..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/15"
            />
          </div>

          <div>
            <label
              htmlFor="budget-limit"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Dinero tope ({initialBudget?.currency ?? currency ?? 'EUR'})
            </label>
            <input
              id="budget-limit"
              type="number"
              required
              min="0.01"
              step="0.01"
              inputMode="decimal"
              value={limitAmount}
              onChange={(e) => setLimitAmount(e.target.value)}
              placeholder="250.00"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 tabular-nums placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/15"
            />
          </div>

          <div className="pt-2 flex items-center justify-between gap-3">
            {initialBudget && onDelete ? (
              <button
                type="button"
                onClick={() => {
                  onDelete(initialBudget.id)
                  onClose()
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 px-3.5 py-2 text-xs font-medium text-rose-700 transition-colors cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Eliminar
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 bg-white hover:bg-slate-100 px-4 py-2 text-xs font-medium text-slate-700 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-xl bg-slate-900 hover:bg-slate-800 px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                {initialBudget ? 'Guardar cambios' : 'Crear presupuesto'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  )
}

export function BudgetFormModal({ open, ...props }: BudgetFormModalProps) {
  if (!open) return null
  return (
    <BudgetFormContent
      key={props.initialBudget?.id ?? 'new'}
      {...props}
    />
  )
}
