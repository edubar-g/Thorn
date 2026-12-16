import type { TransactionResponse } from '../types/transaction.types'

export function getTransactionKey(tx: TransactionResponse): string {
  if (tx.entryReference && tx.entryReference.trim()) {
    return tx.entryReference.trim()
  }
  return [
    getTransactionDate(tx),
    getTransactionTitle(tx),
    tx.money?.amount ?? 0,
    tx.money?.currency ?? '',
    tx.creditDebitIndicator ?? '',
    tx.balanceAfterTransaction?.amount ?? '',
  ].join('|')
}

export function getTransactionDate(tx: TransactionResponse): string {
  return tx.bookingDate ?? tx.transactionDate ?? tx.valueDate ?? ''
}

export function getTransactionTitle(tx: TransactionResponse): string {
  if (tx.creditorName && tx.creditorName.trim()) {
    return tx.creditorName.trim()
  }
  const remittance = tx.remittanceInformation?.find((line) => line && line.trim())
  if (remittance) return remittance.trim()
  return tx.entryReference || 'Movimiento bancario'
}

export function getTransactionSubtitle(tx: TransactionResponse): string {
  const lines = (tx.remittanceInformation ?? [])
    .map((line) => line?.trim() ?? '')
    .filter(Boolean)
  if (lines.length === 0) return ''
  const title = getTransactionTitle(tx)
  const rest = lines.filter((line) => line !== title)
  return rest.join(' · ')
}

export function getSignedAmount(tx: TransactionResponse): number {
  const amount = Number(tx.money?.amount ?? 0)
  if (tx.creditDebitIndicator === 'DBIT') return -Math.abs(amount)
  if (tx.creditDebitIndicator === 'CRDT') return Math.abs(amount)
  return amount
}

export function isExpense(tx: TransactionResponse): boolean {
  return !tx.internalTransfer && getSignedAmount(tx) < 0
}

export function isIncome(tx: TransactionResponse): boolean {
  return !tx.internalTransfer && getSignedAmount(tx) > 0
}

export function formatTransactionStatus(status?: string | null): {
  label: string
  tone: 'emerald' | 'amber' | 'slate'
} {
  switch (status?.toUpperCase()) {
    case 'BOOK':
      return { label: 'Contabilizado', tone: 'emerald' }
    case 'PDNG':
      return { label: 'Pendiente', tone: 'amber' }
    default:
      return { label: status || 'Sin estado', tone: 'slate' }
  }
}

export function matchesSearch(tx: TransactionResponse, query: string): boolean {
  const normalized = query.trim().toLowerCase()
  if (!normalized) return true
  const haystack = [
    tx.creditorName ?? '',
    tx.entryReference ?? '',
    ...(tx.remittanceInformation ?? []),
  ]
    .join(' ')
    .toLowerCase()
  return haystack.includes(normalized)
}

export interface TransactionDayGroup {
  dayKey: string
  netAmount: number
  currency: string
  transactions: TransactionResponse[]
}

export function groupTransactionsByDay(
  transactions: TransactionResponse[],
): TransactionDayGroup[] {
  const groups = new Map<string, TransactionDayGroup>()

  for (const tx of transactions) {
    const rawDate = getTransactionDate(tx)
    const dayKey = rawDate.length >= 10 ? rawDate.slice(0, 10) : 'unknown'
    const signed = tx.internalTransfer ? 0 : getSignedAmount(tx)
    const currency = tx.money?.currency || 'EUR'

    const existing = groups.get(dayKey)
    if (existing) {
      existing.transactions.push(tx)
      existing.netAmount += signed
    } else {
      groups.set(dayKey, {
        dayKey,
        netAmount: signed,
        currency,
        transactions: [tx],
      })
    }
  }

  return Array.from(groups.values()).sort((a, b) => {
    if (a.dayKey === 'unknown') return 1
    if (b.dayKey === 'unknown') return -1
    return b.dayKey.localeCompare(a.dayKey)
  })
}
