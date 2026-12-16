import type { MoneyResponse } from '../../../types/money'

export interface BalanceResponse {
  name: string | null
  type: string | null
  money: MoneyResponse | null
  lastChangedAt: string | null
  referenceDate: string | null
  lastTransactionReference: string | null
}

export interface SyncQuotaResponse {
  maxSyncs: number
  remainingSyncs: number
  windowStartedAt: string | null
  windowResetAt: string | null
  lastSyncedAt: string | null
}

export interface AccountResponse {
  id: string
  sessionId: string | null
  bankName: string | null
  displayName?: string | null
  bankCountry: string | null
  iban: string | null
  holderName: string | null
  description: string | null
  currency: string | null
  accountType: string | null
  validUntil: string | null
  balances: BalanceResponse[]
  syncQuota?: SyncQuotaResponse | null
}
