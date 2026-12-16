import {
  infiniteQueryOptions,
  queryOptions,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'
import { apiRequest } from '../../../lib/api-client'
import type {
  TransactionFilters,
  TransactionPageResponse,
  TransactionResponse,
} from '../types/transaction.types'

export const transactionsKeys = {
  all: ['transactions'] as const,
  list: (filters: TransactionFilters) =>
    ['transactions', 'list', filters] as const,
  period: (dateFrom: string, dateTo: string, accountId?: string) =>
    ['transactions', 'period', { dateFrom, dateTo, accountId }] as const,
}

function buildSearchParams(
  filters: Omit<TransactionFilters, 'accountId'>,
  continuationKey?: string,
): string {
  const params = new URLSearchParams()
  if (filters.dateFrom) params.set('dateFrom', filters.dateFrom)
  if (filters.dateTo) params.set('dateTo', filters.dateTo)
  if (filters.status) params.set('status', filters.status)
  if (continuationKey) params.set('continuationKey', continuationKey)
  const qs = params.toString()
  return qs ? `?${qs}` : ''
}

export function fetchTransactionsPage(
  filters: TransactionFilters,
  continuationKey?: string,
): Promise<TransactionPageResponse> {
  const query = buildSearchParams(filters, continuationKey)
  if (filters.accountId) {
    return apiRequest<TransactionPageResponse>(
      `/api/accounts/${encodeURIComponent(filters.accountId)}/transactions${query}`,
    )
  }
  return apiRequest<TransactionPageResponse>(`/api/transactions${query}`)
}

export function transactionsInfiniteQueryOptions(filters: TransactionFilters) {
  return infiniteQueryOptions({
    queryKey: transactionsKeys.list(filters),
    queryFn: ({ pageParam }) => fetchTransactionsPage(filters, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.continuationKey ?? undefined,
  })
}

const MAX_MONTH_PAGES = 20

export async function fetchAllTransactionsForPeriod(
  dateFrom: string,
  dateTo: string,
  accountId?: string,
): Promise<TransactionResponse[]> {
  const results: TransactionResponse[] = []
  let continuationKey: string | undefined
  let pageCount = 0

  do {
    const page = await fetchTransactionsPage(
      { dateFrom, dateTo, accountId },
      continuationKey,
    )
    results.push(...page.transactions)
    continuationKey = page.continuationKey ?? undefined
    pageCount += 1
  } while (continuationKey && pageCount < MAX_MONTH_PAGES)

  return results
}

export function periodTransactionsQueryOptions(
  dateFrom: string,
  dateTo: string,
  accountId?: string,
) {
  return queryOptions({
    queryKey: transactionsKeys.period(dateFrom, dateTo, accountId),
    queryFn: () => fetchAllTransactionsForPeriod(dateFrom, dateTo, accountId),
  })
}

export function useSetInternalTransferMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (params: {
      transactionKey: string
      internalTransfer: boolean
    }) =>
      apiRequest<void>('/api/transactions/internal-transfers', {
        method: 'PUT',
        body: JSON.stringify(params),
      }),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: transactionsKeys.all }),
        queryClient.invalidateQueries({ queryKey: ['budgets'] }),
        queryClient.invalidateQueries({ queryKey: ['monthly-limit'] }),
      ]),
  })
}
