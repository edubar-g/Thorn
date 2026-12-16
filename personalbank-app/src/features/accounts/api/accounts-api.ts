import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiRequest } from '../../../lib/api-client'
import type { AccountResponse } from '../types/account.types'

export const accountsKeys = {
  all: ['accounts'] as const,
}

export function fetchAccounts(): Promise<AccountResponse[]> {
  return apiRequest<AccountResponse[]>('/api/accounts')
}

export function accountsQueryOptions() {
  return queryOptions({
    queryKey: accountsKeys.all,
    queryFn: fetchAccounts,
  })
}

export function syncAccountRequest(accountId: string): Promise<void> {
  return apiRequest<void>(`/api/accounts/${encodeURIComponent(accountId)}/sync`, {
    method: 'POST',
  })
}

export function updateAccountDisplayNameRequest(
  accountId: string,
  displayName: string | null,
): Promise<void> {
  return apiRequest<void>(
    `/api/accounts/${encodeURIComponent(accountId)}/display-name`,
    {
      method: 'PUT',
      body: JSON.stringify({ displayName }),
    },
  )
}

export function useUpdateAccountDisplayNameMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      accountId,
      displayName,
    }: {
      accountId: string
      displayName: string | null
    }) => updateAccountDisplayNameRequest(accountId, displayName),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: accountsKeys.all }),
        queryClient.invalidateQueries({ queryKey: ['transactions'] }),
        queryClient.invalidateQueries({ queryKey: ['goals'] }),
      ]),
  })
}

export function useSyncAccountMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (accountId: string) => syncAccountRequest(accountId),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: accountsKeys.all }),
        queryClient.invalidateQueries({ queryKey: ['transactions'] }),
        queryClient.invalidateQueries({ queryKey: ['budgets'] }),
        queryClient.invalidateQueries({ queryKey: ['goals'] }),
        queryClient.invalidateQueries({ queryKey: ['monthly-limit'] }),
      ]),
  })
}

export function useSyncAllAccountsMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (accountIds: string[]) => {
      const results = await Promise.allSettled(
        accountIds.map((id) => syncAccountRequest(id)),
      )
      const failed = results.filter(
        (result): result is PromiseRejectedResult => result.status === 'rejected',
      )
      if (failed.length > 0 && failed.length === results.length) {
        const firstReason = failed[0].reason
        throw firstReason instanceof Error
          ? firstReason
          : new Error('No se pudieron sincronizar las cuentas.')
      }
    },
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: accountsKeys.all }),
        queryClient.invalidateQueries({ queryKey: ['transactions'] }),
        queryClient.invalidateQueries({ queryKey: ['budgets'] }),
        queryClient.invalidateQueries({ queryKey: ['goals'] }),
        queryClient.invalidateQueries({ queryKey: ['monthly-limit'] }),
      ]),
  })
}
