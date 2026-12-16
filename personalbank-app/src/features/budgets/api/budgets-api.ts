import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiRequest } from '../../../lib/api-client'
import { monthlyLimitKeys } from '../../dashboard/api/monthly-limit-api'
import type { BudgetCategory, BudgetCategoryInput } from '../types/budget.types'

export const budgetsKeys = {
  all: ['budgets'] as const,
  period: (dateFrom?: string, dateTo?: string) =>
    ['budgets', { dateFrom, dateTo }] as const,
}

function buildMonthQuery(month?: string): string {
  return month ? `?month=${encodeURIComponent(month)}` : ''
}

export function fetchBudgets(
  dateFrom?: string,
  dateTo?: string,
): Promise<BudgetCategory[]> {
  const params = new URLSearchParams()
  if (dateFrom) params.set('dateFrom', dateFrom)
  if (dateTo) params.set('dateTo', dateTo)
  const qs = params.toString()
  return apiRequest<BudgetCategory[]>(`/api/budgets${qs ? `?${qs}` : ''}`)
}

export function budgetsQueryOptions(dateFrom?: string, dateTo?: string) {
  return queryOptions({
    queryKey: budgetsKeys.period(dateFrom, dateTo),
    queryFn: () => fetchBudgets(dateFrom, dateTo),
  })
}

function createBudget(params: {
  input: BudgetCategoryInput
  month?: string
}): Promise<BudgetCategory> {
  return apiRequest<BudgetCategory>(
    `/api/budgets${buildMonthQuery(params.month)}`,
    {
      method: 'POST',
      body: JSON.stringify(params.input),
    },
  )
}

function updateBudget(params: {
  id: string
  input: BudgetCategoryInput
  month?: string
}): Promise<BudgetCategory> {
  return apiRequest<BudgetCategory>(
    `/api/budgets/${encodeURIComponent(params.id)}${buildMonthQuery(params.month)}`,
    {
      method: 'PUT',
      body: JSON.stringify(params.input),
    },
  )
}

function deleteBudget(params: { id: string; month?: string }): Promise<void> {
  return apiRequest<void>(
    `/api/budgets/${encodeURIComponent(params.id)}${buildMonthQuery(params.month)}`,
    {
      method: 'DELETE',
    },
  )
}

export function useCreateBudgetMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createBudget,
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: budgetsKeys.all }),
        queryClient.invalidateQueries({ queryKey: monthlyLimitKeys.all }),
      ]),
  })
}

export function useUpdateBudgetMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateBudget,
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: budgetsKeys.all }),
        queryClient.invalidateQueries({ queryKey: monthlyLimitKeys.all }),
      ]),
  })
}

export function useDeleteBudgetMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteBudget,
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: budgetsKeys.all }),
        queryClient.invalidateQueries({ queryKey: ['budget-assignments'] }),
        queryClient.invalidateQueries({ queryKey: monthlyLimitKeys.all }),
      ]),
  })
}
