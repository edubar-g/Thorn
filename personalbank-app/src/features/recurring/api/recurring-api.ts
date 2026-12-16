import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiRequest } from '../../../lib/api-client'
import type {
  RecurringExpense,
  RecurringExpenseInput,
} from '../types/recurring.types'

export const recurringKeys = {
  all: ['recurring-expenses'] as const,
}

export function fetchRecurringExpenses(): Promise<RecurringExpense[]> {
  return apiRequest<RecurringExpense[]>('/api/recurring-expenses')
}

export function recurringExpensesQueryOptions() {
  return queryOptions({
    queryKey: recurringKeys.all,
    queryFn: fetchRecurringExpenses,
  })
}

function createRecurringExpense(
  input: RecurringExpenseInput,
): Promise<RecurringExpense> {
  return apiRequest<RecurringExpense>('/api/recurring-expenses', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

function updateRecurringExpense(params: {
  id: string
  input: RecurringExpenseInput
}): Promise<RecurringExpense> {
  return apiRequest<RecurringExpense>(
    `/api/recurring-expenses/${encodeURIComponent(params.id)}`,
    {
      method: 'PUT',
      body: JSON.stringify(params.input),
    },
  )
}

function deleteRecurringExpense(id: string): Promise<void> {
  return apiRequest<void>(`/api/recurring-expenses/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}

export function useCreateRecurringExpenseMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createRecurringExpense,
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: recurringKeys.all }),
  })
}

export function useUpdateRecurringExpenseMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateRecurringExpense,
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: recurringKeys.all }),
  })
}

export function useDeleteRecurringExpenseMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteRecurringExpense,
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: recurringKeys.all }),
  })
}
