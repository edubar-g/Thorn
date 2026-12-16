import { queryOptions } from '@tanstack/react-query'
import { apiRequest } from '../../../lib/api-client'

export interface MonthlyLimitResponse {
  limitAmount: number | null
  spentAmount: number
  remainingAmount: number | null
  currency: string
}

export const monthlyLimitKeys = {
  all: ['monthly-limit'] as const,
  period: (dateFrom?: string, dateTo?: string) =>
    ['monthly-limit', dateFrom ?? '', dateTo ?? ''] as const,
}

function buildPeriodQuery(dateFrom?: string, dateTo?: string): string {
  const params = new URLSearchParams()
  if (dateFrom) params.set('dateFrom', dateFrom)
  if (dateTo) params.set('dateTo', dateTo)
  const qs = params.toString()
  return qs ? `?${qs}` : ''
}

export function fetchMonthlyLimit(
  dateFrom?: string,
  dateTo?: string,
): Promise<MonthlyLimitResponse> {
  return apiRequest<MonthlyLimitResponse>(
    `/api/monthly-limit${buildPeriodQuery(dateFrom, dateTo)}`,
  )
}

export function monthlyLimitQueryOptions(dateFrom?: string, dateTo?: string) {
  return queryOptions({
    queryKey: monthlyLimitKeys.period(dateFrom, dateTo),
    queryFn: () => fetchMonthlyLimit(dateFrom, dateTo),
  })
}
