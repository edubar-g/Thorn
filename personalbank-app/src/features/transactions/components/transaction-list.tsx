import { CalendarClock, Loader2, Tag } from 'lucide-react'
import { useMemo, useState } from 'react'
import { BankLogo } from '../../../components/ui/bank-logo'
import { Card } from '../../../components/ui/card'
import { formatDayGroupHeader, formatSignedMoney } from '../../../utils/format'
import { resolveBudgetIconOption } from '../../budgets/utils/budget-icons'
import type { BillingCycleStart } from '../../dashboard/api/billing-cycles-api'
import { formatShortYearMonth } from '../../dashboard/utils/billing-cycle.utils'
import type { TransactionResponse } from '../types/transaction.types'
import {
  formatTransactionStatus,
  getSignedAmount,
  getTransactionDate,
  getTransactionKey,
  getTransactionSubtitle,
  getTransactionTitle,
  groupTransactionsByDay,
} from '../utils/transaction.utils'
import { CategoryPickerModal } from './category-picker-modal'

export interface TransactionCategoryOption {
  id: string
  emoji: string
  name: string
}

interface TransactionListProps {
  transactions: TransactionResponse[]
  categories: TransactionCategoryOption[]
  assignments: Record<string, string>
  shares?: Record<string, number>
  billingCycles?: BillingCycleStart[]
  hasNextPage: boolean
  isFetchingNextPage: boolean
  onLoadMore: () => void
  onSelect: (tx: TransactionResponse) => void
  onAssignCategory: (txKey: string, budgetId: string | null) => void
  onToggleCycleStart?: (
    txKey: string,
    startDate: string,
    existingYearMonth: string | null,
  ) => void
}

const statusClasses = {
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  amber: 'bg-amber-50 text-amber-700 border-amber-200',
  slate: 'bg-slate-100 text-slate-700 border-slate-200',
}

export function TransactionList({
  transactions,
  categories,
  assignments,
  shares = {},
  billingCycles = [],
  hasNextPage,
  isFetchingNextPage,
  onLoadMore,
  onSelect,
  onAssignCategory,
  onToggleCycleStart,
}: TransactionListProps) {
  const [pickerTarget, setPickerTarget] = useState<{
    txKey: string
    title: string
  } | null>(null)

  const categoryById = useMemo(
    () => new Map(categories.map((cat) => [cat.id, cat])),
    [categories],
  )
  const cycleByTxKey = useMemo(
    () => new Map(billingCycles.map((cycle) => [cycle.transactionKey, cycle])),
    [billingCycles],
  )

  const dayGroups = useMemo(
    () => groupTransactionsByDay(transactions),
    [transactions],
  )

  const activePickerBudgetId = pickerTarget
    ? categoryById.has(assignments[pickerTarget.txKey] ?? '')
      ? (assignments[pickerTarget.txKey] ?? null)
      : null
    : null

  return (
    <div className="space-y-4 sm:space-y-5">
      {dayGroups.map((group) => (
        <section key={group.dayKey} className="space-y-2">
          <div className="flex items-baseline justify-between gap-3 px-1">
            <h2 className="text-xs font-semibold text-slate-900">
              {formatDayGroupHeader(group.dayKey)}
            </h2>
            <span
              className={`text-xs font-semibold tabular-nums ${
                group.netAmount > 0 ? 'text-emerald-700' : 'text-slate-600'
              }`}
            >
              {formatSignedMoney(group.netAmount, group.currency)}
            </span>
          </div>

          <Card className="px-4 py-1 sm:px-5">
            <div className="divide-y divide-slate-200">
              {group.transactions.map((tx, index) => {
                const signedAmount = getSignedAmount(tx)
                const isDebit = signedAmount < 0
                const status = formatTransactionStatus(tx.status)
                const title = getTransactionTitle(tx)
                const subtitle = getTransactionSubtitle(tx)
                const txKey = getTransactionKey(tx)
                const txDate = getTransactionDate(tx)
                const matchedCycle = cycleByTxKey.get(txKey)
                const myShare = shares[txKey]
                const accountLabel = tx.accountName || tx.bankName
                const assignedId = assignments[txKey]
                const assignedCategory = assignedId
                  ? categoryById.get(assignedId)
                  : undefined
                const AssignedIcon = assignedCategory
                  ? resolveBudgetIconOption(
                      assignedCategory.emoji,
                      assignedCategory.name,
                    ).icon
                  : null
                const metaText = [accountLabel, subtitle]
                  .filter(Boolean)
                  .join(' · ')

                return (
                  <div
                    key={`${txKey}-${index}`}
                    onClick={() => onSelect(tx)}
                    className="py-3 flex items-center justify-between gap-3 transition-opacity duration-150 active:opacity-75 cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <BankLogo
                        bankName={tx.bankName || tx.accountName}
                        isDebit={isDebit}
                        size="md"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {title}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-medium text-slate-600 mt-0.5">
                          {metaText && (
                            <span className="truncate">{metaText}</span>
                          )}
                          {isDebit && (
                            <>
                              {metaText && (
                                <span
                                  className="text-slate-400"
                                  aria-hidden="true"
                                >
                                  ·
                                </span>
                              )}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setPickerTarget({ txKey, title })
                                }}
                                aria-label={
                                  assignedCategory
                                    ? `Categoría: ${assignedCategory.name}. Pulsar para cambiar`
                                    : `Asignar categoría a ${title}`
                                }
                                className={`inline-flex items-center gap-1 transition-colors cursor-pointer ${
                                  assignedCategory
                                    ? 'text-slate-600 hover:text-slate-900'
                                    : 'text-slate-500 hover:text-slate-900'
                                }`}
                              >
                                {AssignedIcon ? (
                                  <AssignedIcon className="h-3 w-3 shrink-0" />
                                ) : (
                                  <Tag className="h-3 w-3 shrink-0" />
                                )}
                                <span className="truncate">
                                  {assignedCategory
                                    ? assignedCategory.name
                                    : 'Asignar'}
                                </span>
                              </button>
                            </>
                          )}
                          {!isDebit &&
                            !tx.internalTransfer &&
                            (signedAmount > 1500 || Boolean(matchedCycle)) &&
                            txDate &&
                            onToggleCycleStart && (
                              <>
                                {metaText && (
                                  <span
                                    className="text-slate-400"
                                    aria-hidden="true"
                                  >
                                    ·
                                  </span>
                                )}
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    onToggleCycleStart(
                                      txKey,
                                      txDate,
                                      matchedCycle?.yearMonth ?? null,
                                    )
                                  }}
                                  aria-label={
                                    matchedCycle
                                      ? `Inicio de ciclo ${formatShortYearMonth(matchedCycle.yearMonth)}. Pulsar para quitar`
                                      : `Marcar ${title} como inicio de ciclo`
                                  }
                                  className={`inline-flex items-center gap-1 transition-colors cursor-pointer ${
                                    matchedCycle
                                      ? 'text-slate-900 font-semibold'
                                      : 'text-slate-500 hover:text-slate-900'
                                  }`}
                                >
                                  <CalendarClock className="h-3 w-3 shrink-0" />
                                  <span className="truncate">
                                    {matchedCycle
                                      ? `Ciclo ${formatShortYearMonth(matchedCycle.yearMonth)}`
                                      : 'Inicio ciclo'}
                                  </span>
                                </button>
                              </>
                            )}
                          {tx.status?.toUpperCase() === 'PDNG' && (
                            <span
                              className={`inline-flex items-center rounded-full border px-1.5 py-0.25 text-[10px] font-medium ${statusClasses[status.tone]}`}
                            >
                              {status.label}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span
                        className={`hidden md:inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusClasses[status.tone]}`}
                      >
                        {status.label}
                      </span>

                      <div className="flex flex-col items-end">
                        <span
                          className={`text-sm font-semibold tabular-nums whitespace-nowrap ${
                            isDebit ? 'text-rose-700' : 'text-emerald-700'
                          }`}
                        >
                          {formatSignedMoney(
                            signedAmount,
                            tx.money?.currency || 'EUR',
                          )}
                        </span>
                        {isDebit && myShare != null && (
                          <span className="text-[11px] font-medium text-rose-700 tabular-nums whitespace-nowrap">
                            {formatSignedMoney(
                              -Math.abs(myShare),
                              tx.money?.currency || 'EUR',
                            )}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>
        </section>
      ))}

      {hasNextPage && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            disabled={isFetchingNextPage}
            onClick={onLoadMore}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-50 px-5 py-2.5 text-xs font-semibold text-slate-900 transition-colors cursor-pointer"
          >
            {isFetchingNextPage && (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-slate-900" />
            )}
            {isFetchingNextPage ? 'Cargando más...' : 'Cargar más movimientos'}
          </button>
        </div>
      )}

      <CategoryPickerModal
        open={Boolean(pickerTarget)}
        transactionTitle={pickerTarget?.title ?? ''}
        categories={categories}
        selectedBudgetId={activePickerBudgetId}
        onSelect={(budgetId) => {
          if (pickerTarget) {
            onAssignCategory(pickerTarget.txKey, budgetId)
          }
        }}
        onClose={() => setPickerTarget(null)}
      />
    </div>
  )
}
