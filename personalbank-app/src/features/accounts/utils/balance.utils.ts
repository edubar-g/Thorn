import type { AccountResponse, BalanceResponse } from '../types/account.types'

const PREFERRED_BALANCE_TYPES = ['ITAV', 'CLAV', 'XPCD', 'CLBD', 'ITBD']

export function pickPrimaryBalance(account: AccountResponse): BalanceResponse | null {
  if (!account.balances || account.balances.length === 0) return null
  for (const type of PREFERRED_BALANCE_TYPES) {
    const match = account.balances.find((balance) => balance.type === type && balance.money)
    if (match) return match
  }
  return account.balances.find((balance) => balance.money) ?? account.balances[0]
}

export function summarizeBalancesByCurrency(
  accounts: AccountResponse[],
): Array<{ currency: string; amount: number }> {
  const totals = new Map<string, number>()

  for (const account of accounts) {
    const primary = pickPrimaryBalance(account)
    if (!primary?.money) continue
    const currency = primary.money.currency || account.currency || 'EUR'
    totals.set(currency, (totals.get(currency) ?? 0) + Number(primary.money.amount))
  }

  return Array.from(totals.entries()).map(([currency, amount]) => ({
    currency,
    amount,
  }))
}
