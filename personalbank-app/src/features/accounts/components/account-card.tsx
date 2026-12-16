import { Check, ChevronRight, Pencil, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { BankLogo } from '../../../components/ui/bank-logo'
import { formatDate, formatMaskedIban, formatMoney } from '../../../utils/format'
import type { AccountResponse } from '../types/account.types'
import { pickPrimaryBalance } from '../utils/balance.utils'

interface AccountCardProps {
  account: AccountResponse
  isRenaming?: boolean
  onRename: (accountId: string, displayName: string | null) => void
}

export function AccountCard({
  account,
  isRenaming = false,
  onRename,
}: AccountCardProps) {
  const [editingName, setEditingName] = useState(false)
  const [nameDraft, setNameDraft] = useState('')
  const primaryBalance = pickPrimaryBalance(account)
  const effectiveName = account.displayName || account.bankName || 'Banco conectado'

  const handleStartRename = () => {
    setNameDraft(account.displayName ?? account.bankName ?? '')
    setEditingName(true)
  }

  const handleCancelRename = () => {
    setEditingName(false)
    setNameDraft('')
  }

  const handleSubmitRename = (event: FormEvent) => {
    event.preventDefault()
    const trimmed = nameDraft.trim()
    const nextValue =
      trimmed.length === 0 || trimmed === (account.bankName ?? '').trim()
        ? null
        : trimmed
    onRename(account.id, nextValue)
    setEditingName(false)
  }

  const validityLabel = account.validUntil
    ? `Disponible · Hasta ${formatDate(account.validUntil)}`
    : 'Disponible'

  return (
    <article className="rounded-2xl border border-slate-200 account-card-sheen p-4 transition-colors duration-150 hover:border-slate-300 h-full flex flex-col justify-between">
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <BankLogo
            bankName={account.bankName || account.displayName}
            fallback="bank"
            size="md"
          />
          <div className="min-w-0 flex-1">
            {editingName ? (
              <form
                onSubmit={handleSubmitRename}
                className="flex items-center gap-1"
              >
                <input
                  type="text"
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  onPointerDown={(e) => e.stopPropagation()}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') handleCancelRename()
                  }}
                  maxLength={120}
                  placeholder={account.bankName || 'Nombre de cuenta'}
                  autoFocus
                  className="w-full min-w-0 rounded-lg border border-slate-900 bg-white px-2 py-0.5 text-sm font-semibold text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/15"
                />
                <button
                  type="submit"
                  disabled={isRenaming}
                  aria-label="Guardar nombre"
                  className="rounded-lg bg-slate-900 hover:bg-slate-800 p-1 text-white transition-colors cursor-pointer shrink-0"
                >
                  <Check className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleCancelRename}
                  aria-label="Cancelar edición"
                  className="rounded-lg border border-slate-200 bg-white hover:bg-slate-100 p-1 text-slate-600 transition-colors cursor-pointer shrink-0"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </form>
            ) : (
              <div className="flex items-center gap-1.5 min-w-0">
                <h2 className="text-sm font-semibold text-slate-900 truncate">
                  {effectiveName}
                </h2>
                <button
                  type="button"
                  onClick={handleStartRename}
                  aria-label={`Editar nombre de ${effectiveName}`}
                  title="Editar nombre"
                  className="text-slate-400 hover:text-slate-900 transition-colors cursor-pointer shrink-0"
                >
                  <Pencil className="h-3 w-3" />
                </button>
              </div>
            )}
            <p className="text-[11px] font-medium text-slate-600 tabular-nums truncate mt-0.5">
              {formatMaskedIban(account.iban)}
            </p>
          </div>
        </div>

        <Link
          to={`/transactions?accountId=${encodeURIComponent(account.id)}`}
          aria-label={`Ver movimientos de ${effectiveName}`}
          className="h-8 w-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-900 flex items-center justify-center transition-colors active:scale-95 shrink-0"
        >
          <ChevronRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-3.5 flex items-baseline justify-between gap-2">
        <p className="text-sm font-semibold text-slate-900 tabular-nums">
          {primaryBalance?.money
            ? formatMoney(
                Number(primaryBalance.money.amount),
                primaryBalance.money.currency || account.currency || 'EUR',
              )
            : 'Sin saldo'}
        </p>
        <span className="text-[11px] font-medium text-slate-600 truncate">
          {validityLabel}
        </span>
      </div>
    </article>
  )
}
