import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiRequest } from '../../../lib/api-client'
import { monthlyLimitKeys } from '../../dashboard/api/monthly-limit-api'
import { budgetsKeys } from './budgets-api'

export type BudgetAssignmentsMap = Record<string, string>

export const budgetAssignmentsKeys = {
  all: ['budget-assignments'] as const,
}

export function fetchBudgetAssignments(): Promise<BudgetAssignmentsMap> {
  return apiRequest<BudgetAssignmentsMap>('/api/budgets/assignments')
}

export function budgetAssignmentsQueryOptions() {
  return queryOptions({
    queryKey: budgetAssignmentsKeys.all,
    queryFn: fetchBudgetAssignments,
  })
}

function assignBudget(params: {
  txKey: string
  budgetId: string | null
}): Promise<void> {
  return apiRequest<void>('/api/budgets/assignments', {
    method: 'PUT',
    body: JSON.stringify({
      transactionKey: params.txKey,
      budgetId: params.budgetId,
    }),
  })
}

export function useAssignBudgetMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: assignBudget,
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: budgetAssignmentsKeys.all }),
        queryClient.invalidateQueries({ queryKey: budgetsKeys.all }),
        queryClient.invalidateQueries({ queryKey: monthlyLimitKeys.all }),
      ]),
  })
}
