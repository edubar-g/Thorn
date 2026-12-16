import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiRequest } from '../../../lib/api-client'
import type { SavingsGoal, SavingsGoalInput } from '../types/goal.types'

export const goalsKeys = {
  all: ['goals'] as const,
}

export function fetchGoals(): Promise<SavingsGoal[]> {
  return apiRequest<SavingsGoal[]>('/api/goals')
}

export function goalsQueryOptions() {
  return queryOptions({
    queryKey: goalsKeys.all,
    queryFn: fetchGoals,
  })
}

function createGoal(input: SavingsGoalInput): Promise<SavingsGoal> {
  return apiRequest<SavingsGoal>('/api/goals', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

function updateGoal(params: {
  id: string
  input: SavingsGoalInput
}): Promise<SavingsGoal> {
  return apiRequest<SavingsGoal>(`/api/goals/${encodeURIComponent(params.id)}`, {
    method: 'PUT',
    body: JSON.stringify(params.input),
  })
}

function deleteGoal(id: string): Promise<void> {
  return apiRequest<void>(`/api/goals/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}

export function useCreateGoalMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createGoal,
    onSettled: () => queryClient.invalidateQueries({ queryKey: goalsKeys.all }),
  })
}

export function useUpdateGoalMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateGoal,
    onSettled: () => queryClient.invalidateQueries({ queryKey: goalsKeys.all }),
  })
}

export function useDeleteGoalMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteGoal,
    onSettled: () => queryClient.invalidateQueries({ queryKey: goalsKeys.all }),
  })
}
