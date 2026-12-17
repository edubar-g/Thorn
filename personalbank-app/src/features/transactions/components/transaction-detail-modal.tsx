import { Check, X } from 'lucide-react'
import { useState } from 'react'
import { createPortal } from 'react-dom'
import { BankLogo } from '../../../components/ui/bank-logo'
import { useBackHandler } from '../../../lib/back-handler'
import { useScrollLock } from '../../../lib/scroll-lock'
import { formatDate, formatMoney, formatSignedMoney } from '../../../utils/format'
import type { TransactionResponse } from '../types/transaction.types'
import {
  formatTransactionStatus,
  getSignedAmount,
  getTransactionKey,
  getTransactionTitle,
} from '../utils/transaction.utils'

interface TransactionDetailModalProps {
  transaction: TransactionResponse | null
  myShare?: number | null
  isUpdatingTransfer?: boolean
  isUpdatingShare?: boolean
  onToggleInternalTransfer?: (txKey: string, nextValue: boolean) => void
  onSaveShare?: (txKey: string, amount: number | null) => void
  onClose: () => void
}

function MyShareRow({
  txKey,
  maxAmount,
  currency,
  savedShare,
  disabled,
  onSave,
}: {
  txKey: string
  maxAmount: number
  currency: string
  savedShare: number | null
  disabled: boolean
  onSave: (txKey: string, amount: number | null) => void
}) {
  const [draft, setDraft] = useState(() =>
    savedShare != null ? String(savedShare) : '',
  )

  const trimmed = draft.trim().replace(',', '.')
  const parsed = trimmed === '' ? null : Number(trimmed)
  const isValid =
    parsed === null ||
    (Number.isFinite(parsed) && parsed >= 0 && parsed <= maxAmount)
  const normalizedSaved = savedShare != null ? Number(savedShare) : null
  const isDirty = isValid && parsed !== normalizedSaved

  const commit = () => {
    if (!isValid || !isDirty || disabled) return
    const nextValue =
      parsed === null ? null : Math.round(parsed * 100) / 100
    onSave(txKey, nextValue)
  }

  const handleClear = () => {
    setDraft('')
    if (normalizedSaved !== null && !disabled) {
      onSave(txKey, null)
    }
  }

  return (
    <div className="flex items-center justify-between gap-3">
      <label
        htmlFor="tx-my-share-input"
        className="text-xs font-medium text-slate-600"
      >
        Mi parte
      </label>
      <div className="flex items-center gap-1.5">
        <div className="relative flex items-center">
          <input
            id="tx-my-share-input"
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0"
            max={maxAmount}
            value={draft}
            disabled={disabled}
            placeholder={maxAmount.toFixed(2)}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                commit()
              }
            }}
            className={`w-24 rounded-lg border bg-slate-50 pl-2.5 pr-6 py-1 text-right text-xs font-semibold tabular-nums text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none disabled:opacity-50 ${
              isValid
                ? 'border-slate-200 focus:border-slate-900'
                : 'border-rose-400 focus:border-rose-600'
            }`}
          />
          <span className="pointer-events-none absolute right-2 text-[11px] font-medium text-slate-400">
            {currency === 'EUR' ? '€' : currency}
          </span>
        </div>
        {isDirty && (
          <button
            type="button"
            disabled={disabled}
            onMouseDown={(e) => e.preventDefault()}
            onClick={commit}
            aria-label="Guardar mi parte"
            className="p-1 rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50"
          >
            <Check className="h-3.5 w-3.5" />
          </button>
        )}
        {!isDirty && normalizedSaved !== null && (
          <button
            type="button"
            disabled={disabled}
            onClick={handleClear}
            aria-label="Restaurar importe completo"
            className="p-1 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer disabled:opacity-50"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  )
}

export function TransactionDetailModal({
  transaction,
  myShare = null,
  isUpdatingTransfer = false,
  isUpdatingShare = false,
  onToggleInternalTransfer,
  onSaveShare,
  onClose,
}: TransactionDetailModalProps) {
  useBackHandler(Boolean(transaction), onClose)
  useScrollLock(Boolean(transaction))

  if (!transaction) return null

  const signedAmount = getSignedAmount(transaction)
  const isDebit = signedAmount < 0
  const isTransfer = Boolean(transaction.internalTransfer)
  const txKey = getTransactionKey(transaction)
  const status = formatTransactionStatus(transaction.status)

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/40 backdrop-blur-sm p-0 sm:p-4 touch-none overscroll-none"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[90vh] overflow-y-auto overscroll-contain touch-pan-y rounded-t-3xl sm:rounded-2xl border border-slate-200 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-slate-200">
          <div className="min-w-0">
            <p className="text-xs text-slate-500">Detalle del movimiento</p>
            <h2 className="text-lg font-semibold text-slate-900 truncate mt-0.5">
              {getTransactionTitle(transaction)}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="rounded-xl bg-slate-100 border border-slate-200 p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-600">Importe</p>
              <p
                className={`text-2xl font-bold tabular-nums mt-0.5 ${
                  isDebit ? 'text-rose-700' : 'text-emerald-700'
                }`}
              >
                {formatSignedMoney(
                  signedAmount,
                  transaction.money?.currency || 'EUR',
                )}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-600">Tipo</p>
              <p className="text-sm font-medium text-slate-800 mt-0.5">
                {transaction.creditDebitIndicator === 'DBIT'
                  ? 'Gasto (DBIT)'
                  : transaction.creditDebitIndicator === 'CRDT'
                    ? 'Ingreso (CRDT)'
                    : 'Sin indicador'}
              </p>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-4 text-sm">
            {(transaction.accountName || transaction.bankName) && (
              <div className="col-span-2">
                <dt className="text-xs text-slate-500">Cuenta</dt>
                <dd className="font-medium text-slate-900 mt-1 flex items-center gap-2">
                  <BankLogo
                    bankName={transaction.bankName || transaction.accountName}
                    isDebit={isDebit}
                  />
                  <span>{transaction.accountName || transaction.bankName}</span>
                </dd>
              </div>
            )}
            <div>
              <dt className="text-xs text-slate-500">Estado</dt>
              <dd className="font-medium text-slate-900 mt-0.5">{status.label}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Fecha contable</dt>
              <dd className="font-medium text-slate-900 mt-0.5">
                {formatDate(transaction.bookingDate)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Fecha valor</dt>
              <dd className="font-medium text-slate-900 mt-0.5">
                {formatDate(transaction.valueDate)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Fecha operación</dt>
              <dd className="font-medium text-slate-900 mt-0.5">
                {formatDate(transaction.transactionDate)}
              </dd>
            </div>
            {transaction.balanceAfterTransaction && (
              <div>
                <dt className="text-xs text-slate-500">Saldo tras operación</dt>
                <dd className="font-medium text-slate-900 tabular-nums mt-0.5">
                  {formatMoney(
                    Number(transaction.balanceAfterTransaction.amount),
                    transaction.balanceAfterTransaction.currency,
                  )}
                </dd>
              </div>
            )}
            {transaction.entryReference && (
              <div>
                <dt className="text-xs text-slate-500">Referencia</dt>
                <dd className="font-mono text-xs text-slate-700 break-all mt-0.5">
                  {transaction.entryReference}
                </dd>
              </div>
            )}
          </dl>

          {transaction.remittanceInformation &&
            transaction.remittanceInformation.length > 0 && (
              <div>
                <p className="text-xs text-slate-500 mb-1.5">
                  Concepto bancario
                </p>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1 text-xs text-slate-700">
                  {transaction.remittanceInformation.map((line, i) => (
                    <p key={i}>{line}</p>
                  ))}
                </div>
              </div>
            )}

          {(onToggleInternalTransfer || (isDebit && onSaveShare)) && (
            <div className="pt-4 border-t border-slate-200 space-y-3">
              {isDebit && onSaveShare && (
                <MyShareRow
                  key={`${txKey}-${myShare ?? 'full'}`}
                  txKey={txKey}
                  maxAmount={Math.abs(signedAmount)}
                  currency={transaction.money?.currency || 'EUR'}
                  savedShare={myShare}
                  disabled={isUpdatingShare}
                  onSave={onSaveShare}
                />
              )}
              {onToggleInternalTransfer && (
                <label className="flex items-center justify-between gap-3 cursor-pointer select-none">
                  <span className="text-xs font-medium text-slate-600">
                    Movimiento entre mis cuentas
                  </span>
                  <input
                    type="checkbox"
                    checked={isTransfer}
                    disabled={isUpdatingTransfer}
                    onChange={(e) =>
                      onToggleInternalTransfer(txKey, e.target.checked)
                    }
                    className="h-4 w-4 rounded border-slate-300 accent-slate-900 cursor-pointer disabled:opacity-50"
                  />
                </label>
              )}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}
