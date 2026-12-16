import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiRequest } from '../../../lib/api-client'
import { budgetsKeys } from '../../budgets/api/budgets-api'
import { monthlyLimitKeys } from './monthly-limit-api'

export interface BillingCycleStart {
  yearMonth: string
  startDate: string
  transactionKey: string
}

export const billingCyclesKeys = {
  all: ['billing-cycles'] as const,
}

export function fetchBillingCycles(): Promise<BillingCycleStart[]> {
  return apiRequest<BillingCycleStart[]>('/api/billing-cycles')
}

export function billingCyclesQueryOptions() {
  return queryOptions({
    queryKey: billingCyclesKeys.all,
    queryFn: fetchBillingCycles,
  })
}

export function useMarkBillingCycleMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (params: { transactionKey: string; startDate: string }) =>
      apiRequest<BillingCycleStart>('/api/billing-cycles', {
        method: 'PUT',
        body: JSON.stringify(params),
      }),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: billingCyclesKeys.all }),
        queryClient.invalidateQueries({ queryKey: budgetsKeys.all }),
        queryClient.invalidateQueries({ queryKey: monthlyLimitKeys.all }),
      ]),
  })
}

export function useDeleteBillingCycleMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (yearMonth: string) =>
      apiRequest<void>(`/api/billing-cycles/${encodeURIComponent(yearMonth)}`, {
        method: 'DELETE',
      }),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: billingCyclesKeys.all }),
        queryClient.invalidateQueries({ queryKey: budgetsKeys.all }),
        queryClient.invalidateQueries({ queryKey: monthlyLimitKeys.all }),
      ]),
  })
}
