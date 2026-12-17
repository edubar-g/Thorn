import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiRequest } from '../../../lib/api-client'
import { monthlyLimitKeys } from '../../dashboard/api/monthly-limit-api'
import { budgetsKeys } from './budgets-api'

export type TransactionSharesMap = Record<string, number>

export const transactionSharesKeys = {
  all: ['transaction-shares'] as const,
}

export function fetchTransactionShares(): Promise<TransactionSharesMap> {
  return apiRequest<TransactionSharesMap>('/api/budgets/shares')
}

export function transactionSharesQueryOptions() {
  return queryOptions({
    queryKey: transactionSharesKeys.all,
    queryFn: fetchTransactionShares,
  })
}

export function useSetTransactionShareMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (params: { txKey: string; amount: number | null }) =>
      apiRequest<void>('/api/budgets/shares', {
        method: 'PUT',
        body: JSON.stringify({
          transactionKey: params.txKey,
          amount: params.amount,
        }),
      }),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: transactionSharesKeys.all }),
        queryClient.invalidateQueries({ queryKey: budgetsKeys.all }),
        queryClient.invalidateQueries({ queryKey: monthlyLimitKeys.all }),
      ]),
  })
}
