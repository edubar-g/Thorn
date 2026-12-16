import { Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { BottomSheetModal } from '../../../components/ui/bottom-sheet-modal'
import type {
  RecurringExpense,
  RecurringExpenseInput,
} from '../types/recurring.types'
import {
  RECURRING_ICON_OPTIONS,
  resolveRecurringIconKey,
} from '../utils/recurring-icons'

interface RecurringExpenseModalProps {
  open: boolean
  initialExpense: RecurringExpense | null
  currency?: string
  onClose: () => void
  onSave: (input: RecurringExpenseInput, existingId?: string) => void
  onDelete?: (id: string) => void
}

function RecurringExpenseFormContent({
  initialExpense,
  currency = 'EUR',
  onClose,
  onSave,
  onDelete,
}: Omit<RecurringExpenseModalProps, 'open'>) {
  const [iconKey, setIconKey] = useState(() =>
    resolveRecurringIconKey(initialExpense?.emoji, initialExpense?.name),
  )
  const [name, setName] = useState(initialExpense?.name ?? '')
  const [amount, setAmount] = useState(
    initialExpense ? String(initialExpense.amount) : '',
  )
  const [billingDay, setBillingDay] = useState(
    initialExpense?.billingDay ? String(initialExpense.billingDay) : '',
  )

  const effectiveCurrency = initialExpense?.currency ?? currency

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const parsedAmount = Number(amount.replace(',', '.'))
    if (!name.trim() || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      return
    }
    const parsedDay = billingDay.trim() ? Number.parseInt(billingDay, 10) : null
    const safeDay =
      parsedDay && parsedDay >= 1 && parsedDay <= 31 ? parsedDay : null

    onSave(
      {
        name: name.trim(),
        emoji: iconKey,
        amount: Math.round(parsedAmount * 100) / 100,
        currency: effectiveCurrency,
        frequency: initialExpense?.frequency ?? 'monthly',
        billingDay: safeDay,
      },
      initialExpense?.id,
    )
    onClose()
  }

  return (
    <BottomSheetModal
      open
      title={
        initialExpense ? 'Editar gasto recurrente' : 'Nuevo gasto recurrente'
      }
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="space-y-1.5">
          <span className="block text-xs font-semibold text-slate-600">
            Icono
          </span>
          <div className="grid grid-cols-6 gap-1.5">
            {RECURRING_ICON_OPTIONS.map((option) => {
              const Icon = option.icon
              const selected = iconKey === option.key
              return (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => setIconKey(option.key)}
                  aria-label={option.label}
                  title={option.label}
                  className={`h-10 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                    selected
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </button>
              )
            })}
          </div>
        </div>

        <label className="block space-y-1">
          <span className="block text-xs font-semibold text-slate-600">
            Concepto
          </span>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej. Gimnasio"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/15"
          />
        </label>

        <div className="grid grid-cols-2 gap-2.5">
          <label className="block space-y-1">
            <span className="block text-xs font-semibold text-slate-600">
              Importe ({effectiveCurrency})
            </span>
            <input
              type="number"
              required
              min="0.01"
              step="0.01"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="38.90"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 tabular-nums placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/15"
            />
          </label>
          <label className="block space-y-1">
            <span className="block text-xs font-semibold text-slate-600">
              Día de cobro
            </span>
            <input
              type="number"
              min="1"
              max="31"
              inputMode="numeric"
              value={billingDay}
              onChange={(e) => setBillingDay(e.target.value)}
              placeholder="Ej. 1"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 tabular-nums placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/15"
            />
          </label>
        </div>

        <div className="pt-2 space-y-2">
          <button
            type="submit"
            className="w-full rounded-full bg-slate-900 hover:bg-slate-800 text-white py-3 text-xs font-semibold transition-colors active:scale-[0.99] cursor-pointer"
          >
            {initialExpense ? 'Guardar cambios' : 'Guardar gasto recurrente'}
          </button>

          {initialExpense && onDelete && (
            <button
              type="button"
              onClick={() => {
                onDelete(initialExpense.id)
                onClose()
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 hover:bg-rose-100 py-2.5 text-xs font-semibold text-rose-700 transition-colors cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Eliminar gasto recurrente
            </button>
          )}
        </div>
      </form>
    </BottomSheetModal>
  )
}

export function RecurringExpenseModal({
  open,
  ...props
}: RecurringExpenseModalProps) {
  if (!open) return null
  return (
    <RecurringExpenseFormContent
      key={props.initialExpense?.id ?? 'new'}
      {...props}
    />
  )
}
