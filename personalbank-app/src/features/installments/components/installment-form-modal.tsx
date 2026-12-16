import { Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { BottomSheetModal } from '../../../components/ui/bottom-sheet-modal'
import { formatMoney } from '../../../utils/format'
import type { Installment, InstallmentInput } from '../types/installment.types'
import {
  INSTALLMENT_ICON_OPTIONS,
  resolveInstallmentIconKey,
} from '../utils/installment-icons'

interface InstallmentFormModalProps {
  open: boolean
  initialInstallment: Installment | null
  currency?: string
  onClose: () => void
  onSave: (input: InstallmentInput, existingId?: string) => void
  onDelete?: (id: string) => void
}

function InstallmentFormContent({
  initialInstallment,
  currency = 'EUR',
  onClose,
  onSave,
  onDelete,
}: Omit<InstallmentFormModalProps, 'open'>) {
  const [iconKey, setIconKey] = useState(() =>
    resolveInstallmentIconKey(
      initialInstallment?.emoji,
      initialInstallment?.name,
    ),
  )
  const [name, setName] = useState(initialInstallment?.name ?? '')
  const [totalAmountText, setTotalAmountText] = useState(
    initialInstallment ? String(initialInstallment.totalAmount) : '',
  )
  const [totalInstallmentsText, setTotalInstallmentsText] = useState(
    initialInstallment ? String(initialInstallment.totalInstallments) : '12',
  )
  const [paidInstallmentsText, setPaidInstallmentsText] = useState(
    initialInstallment ? String(initialInstallment.paidInstallments) : '0',
  )
  const [billingDayText, setBillingDayText] = useState(
    initialInstallment?.billingDay ? String(initialInstallment.billingDay) : '',
  )

  const parsedTotal = Number(totalAmountText.replace(',', '.'))
  const parsedCount = Number.parseInt(totalInstallmentsText, 10)
  const effectiveCurrency = initialInstallment?.currency ?? currency
  const estimatedMonthly =
    Number.isFinite(parsedTotal) &&
    parsedTotal > 0 &&
    Number.isFinite(parsedCount) &&
    parsedCount >= 1
      ? parsedTotal / parsedCount
      : 0

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (
      !name.trim() ||
      !Number.isFinite(parsedTotal) ||
      parsedTotal <= 0 ||
      !Number.isFinite(parsedCount) ||
      parsedCount < 1
    ) {
      return
    }
    const parsedPaidRaw = Number.parseInt(paidInstallmentsText || '0', 10)
    const parsedPaid = Number.isFinite(parsedPaidRaw)
      ? Math.max(0, Math.min(parsedCount, parsedPaidRaw))
      : 0
    const parsedDayRaw = billingDayText.trim()
      ? Number.parseInt(billingDayText, 10)
      : null
    const billingDay =
      parsedDayRaw && parsedDayRaw >= 1 && parsedDayRaw <= 31
        ? parsedDayRaw
        : null

    onSave(
      {
        name: name.trim(),
        emoji: iconKey,
        totalAmount: Math.round(parsedTotal * 100) / 100,
        totalInstallments: parsedCount,
        paidInstallments: parsedPaid,
        billingDay,
        currency: effectiveCurrency,
      },
      initialInstallment?.id,
    )
    onClose()
  }

  return (
    <BottomSheetModal
      open
      title={initialInstallment ? 'Editar plazo' : 'Nuevo plazo'}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="space-y-1.5">
          <span className="block text-xs font-semibold text-slate-600">
            Icono
          </span>
          <div className="grid grid-cols-6 gap-1.5">
            {INSTALLMENT_ICON_OPTIONS.map((option) => {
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
            placeholder="Ej. MacBook Air"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/15"
          />
        </label>

        <div className="grid grid-cols-2 gap-2.5">
          <label className="block space-y-1">
            <span className="block text-xs font-semibold text-slate-600">
              Importe total ({effectiveCurrency})
            </span>
            <input
              type="number"
              required
              min="0.01"
              step="0.01"
              inputMode="decimal"
              value={totalAmountText}
              onChange={(e) => setTotalAmountText(e.target.value)}
              placeholder="1200.00"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 tabular-nums placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/15"
            />
          </label>
          <label className="block space-y-1">
            <span className="block text-xs font-semibold text-slate-600">
              Nº de cuotas
            </span>
            <input
              type="number"
              required
              min="1"
              max="360"
              inputMode="numeric"
              value={totalInstallmentsText}
              onChange={(e) => setTotalInstallmentsText(e.target.value)}
              placeholder="12"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 tabular-nums placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/15"
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <label className="block space-y-1">
            <span className="block text-xs font-semibold text-slate-600">
              Cuotas pagadas
            </span>
            <input
              type="number"
              min="0"
              max={Number.isFinite(parsedCount) && parsedCount > 0 ? parsedCount : 360}
              inputMode="numeric"
              value={paidInstallmentsText}
              onChange={(e) => setPaidInstallmentsText(e.target.value)}
              placeholder="0"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 tabular-nums placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/15"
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
              value={billingDayText}
              onChange={(e) => setBillingDayText(e.target.value)}
              placeholder="Ej. 5"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 tabular-nums placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/15"
            />
          </label>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-slate-600">
            Cuota mensual estimada
          </span>
          <span className="text-xs font-semibold text-slate-900 tabular-nums">
            {formatMoney(estimatedMonthly, effectiveCurrency)} / mes
          </span>
        </div>

        <div className="pt-2 space-y-2">
          <button
            type="submit"
            className="w-full rounded-full bg-slate-900 hover:bg-slate-800 text-white py-3 text-xs font-semibold transition-colors active:scale-[0.99] cursor-pointer"
          >
            {initialInstallment ? 'Guardar cambios' : 'Añadir plazo'}
          </button>

          {initialInstallment && onDelete && (
            <button
              type="button"
              onClick={() => {
                onDelete(initialInstallment.id)
                onClose()
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 hover:bg-rose-100 py-2.5 text-xs font-semibold text-rose-700 transition-colors cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Eliminar plazo
            </button>
          )}
        </div>
      </form>
    </BottomSheetModal>
  )
}

export function InstallmentFormModal({
  open,
  ...props
}: InstallmentFormModalProps) {
  if (!open) return null
  return (
    <InstallmentFormContent
      key={props.initialInstallment?.id ?? 'new'}
      {...props}
    />
  )
}
