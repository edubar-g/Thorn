import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiRequest } from '../../../lib/api-client'
import type { Installment, InstallmentInput } from '../types/installment.types'

export const installmentsKeys = {
  all: ['installments'] as const,
}

export function installmentsQueryOptions() {
  return queryOptions({
    queryKey: installmentsKeys.all,
    queryFn: () => apiRequest<Installment[]>('/api/installments'),
  })
}

export function useCreateInstallmentMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: InstallmentInput) =>
      apiRequest<Installment>('/api/installments', {
        method: 'POST',
        body: JSON.stringify(input),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: installmentsKeys.all })
    },
  })
}

export function useUpdateInstallmentMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: InstallmentInput }) =>
      apiRequest<Installment>(`/api/installments/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify(input),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: installmentsKeys.all })
    },
  })
}

export function useDeleteInstallmentMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest<void>(`/api/installments/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: installmentsKeys.all })
    },
  })
}
