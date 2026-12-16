import type { MoneyResponse } from '../../../types/money'

export interface TransactionResponse {
  entryReference: string | null
  money: MoneyResponse | null
  creditDebitIndicator: 'DBIT' | 'CRDT' | string | null
  status: string | null
  bookingDate: string | null
  valueDate: string | null
  transactionDate: string | null
  creditorName: string | null
  remittanceInformation: string[] | null
  balanceAfterTransaction: MoneyResponse | null
  accountName?: string | null
  bankName?: string | null
  internalTransfer?: boolean
}

export interface TransactionPageResponse {
  transactions: TransactionResponse[]
  continuationKey: string | null
}

export type TransactionDirection = 'all' | 'expense' | 'income'

export interface TransactionFilters {
  accountId?: string
  dateFrom?: string
  dateTo?: string
  status?: string
}
