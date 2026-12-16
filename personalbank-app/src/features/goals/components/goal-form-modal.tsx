import { Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { BottomSheetModal } from '../../../components/ui/bottom-sheet-modal'
import { formatMoney } from '../../../utils/format'
import type {
  GoalAccountOption,
  SavingsGoal,
  SavingsGoalInput,
} from '../types/goal.types'
import { GOAL_ICON_OPTIONS, resolveGoalIconKey } from '../utils/goal-icons'

interface GoalFormModalProps {
  open: boolean
  initialGoal: SavingsGoal | null
  accounts: GoalAccountOption[]
  currency?: string
  onClose: () => void
  onSave: (input: SavingsGoalInput, existingId?: string) => void
  onDelete?: (id: string) => void
}

function GoalFormContent({
  initialGoal,
  accounts,
  currency = 'EUR',
  onClose,
  onSave,
  onDelete,
}: Omit<GoalFormModalProps, 'open'>) {
  const [iconKey, setIconKey] = useState(() =>
    resolveGoalIconKey(initialGoal?.emoji, initialGoal?.name),
  )
  const [name, setName] = useState(initialGoal?.name ?? '')
  const [targetAmount, setTargetAmount] = useState(
    initialGoal ? String(initialGoal.targetAmount) : '',
  )
  const [currentAmount, setCurrentAmount] = useState(
    initialGoal ? String(initialGoal.currentAmount) : '0',
  )
  const [linkedAccountId, setLinkedAccountId] = useState<string>(
    initialGoal?.linkedAccountId ?? '',
  )
  const [targetDate, setTargetDate] = useState(initialGoal?.targetDate ?? '')

  const selectedAccount = accounts.find((acc) => acc.id === linkedAccountId)
  const effectiveCurrency =
    selectedAccount?.currency ?? initialGoal?.currency ?? currency

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const parsedTarget = Number(targetAmount.replace(',', '.'))
    const parsedCurrent = Number((currentAmount || '0').replace(',', '.'))
    if (!name.trim() || !Number.isFinite(parsedTarget) || parsedTarget <= 0) {
      return
    }
    const safeCurrent =
      Number.isFinite(parsedCurrent) && parsedCurrent >= 0 ? parsedCurrent : 0

    onSave(
      {
        name: name.trim(),
        emoji: iconKey,
        targetAmount: Math.round(parsedTarget * 100) / 100,
        currentAmount: selectedAccount
          ? Math.max(0, selectedAccount.balance)
          : Math.round(safeCurrent * 100) / 100,
        currency: effectiveCurrency,
        linkedAccountId: linkedAccountId || null,
        targetDate: targetDate.trim() || null,
      },
      initialGoal?.id,
    )
    onClose()
  }

  return (
    <BottomSheetModal
      open
      title={initialGoal ? 'Editar meta' : 'Nueva meta'}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="space-y-1.5">
          <span className="block text-xs font-semibold text-slate-600">
            Icono
          </span>
          <div className="grid grid-cols-6 gap-1.5">
            {GOAL_ICON_OPTIONS.map((option) => {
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
            Nombre de la meta
          </span>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej. Fondo de emergencia"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/15"
          />
        </label>

        <div className="grid grid-cols-2 gap-2.5">
          <label className="block space-y-1">
            <span className="block text-xs font-semibold text-slate-600">
              Objetivo ({effectiveCurrency})
            </span>
            <input
              type="number"
              required
              min="0.01"
              step="0.01"
              inputMode="decimal"
              value={targetAmount}
              onChange={(e) => setTargetAmount(e.target.value)}
              placeholder="2500.00"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 tabular-nums placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/15"
            />
          </label>

          <label className="block space-y-1">
            <span className="block text-xs font-semibold text-slate-600">
              Ahorrado inicial
            </span>
            {selectedAccount ? (
              <div className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700 tabular-nums truncate">
                {formatMoney(selectedAccount.balance, selectedAccount.currency)}
              </div>
            ) : (
              <input
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                value={currentAmount}
                onChange={(e) => setCurrentAmount(e.target.value)}
                placeholder="0.00"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 tabular-nums placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/15"
              />
            )}
          </label>
        </div>

        <label className="block space-y-1">
          <span className="block text-xs font-semibold text-slate-600">
            Cuenta vinculada (opcional)
          </span>
          <select
            value={linkedAccountId}
            onChange={(e) => setLinkedAccountId(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/15"
          >
            <option value="">Sin cuenta vinculada</option>
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="block text-xs font-semibold text-slate-600">
            Fecha objetivo (opcional)
          </span>
          <input
            type="text"
            maxLength={32}
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            placeholder="Ej. Octubre 2027"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/15"
          />
        </label>

        <div className="pt-2 space-y-2">
          <button
            type="submit"
            className="w-full rounded-full bg-slate-900 hover:bg-slate-800 text-white py-3 text-xs font-semibold transition-colors active:scale-[0.99] cursor-pointer"
          >
            {initialGoal ? 'Guardar cambios' : 'Crear meta'}
          </button>

          {initialGoal && onDelete && (
            <button
              type="button"
              onClick={() => {
                onDelete(initialGoal.id)
                onClose()
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 hover:bg-rose-100 py-2.5 text-xs font-semibold text-rose-700 transition-colors cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Eliminar meta
            </button>
          )}
        </div>
      </form>
    </BottomSheetModal>
  )
}

export function GoalFormModal({ open, ...props }: GoalFormModalProps) {
  if (!open) return null
  return <GoalFormContent key={props.initialGoal?.id ?? 'new'} {...props} />
}
