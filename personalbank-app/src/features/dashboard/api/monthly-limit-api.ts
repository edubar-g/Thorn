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
  period: (dateFrom?: string, dateTo?: string, month?: string) =>
    ['monthly-limit', dateFrom ?? '', dateTo ?? '', month ?? ''] as const,
}

function buildPeriodQuery(
  dateFrom?: string,
  dateTo?: string,
  month?: string,
): string {
  const params = new URLSearchParams()
  if (dateFrom) params.set('dateFrom', dateFrom)
  if (dateTo) params.set('dateTo', dateTo)
  if (month) params.set('month', month)
  const qs = params.toString()
  return qs ? `?${qs}` : ''
}

export function fetchMonthlyLimit(
  dateFrom?: string,
  dateTo?: string,
  month?: string,
): Promise<MonthlyLimitResponse> {
  return apiRequest<MonthlyLimitResponse>(
    `/api/monthly-limit${buildPeriodQuery(dateFrom, dateTo, month)}`,
  )
}

export function monthlyLimitQueryOptions(
  dateFrom?: string,
  dateTo?: string,
  month?: string,
) {
  return queryOptions({
    queryKey: monthlyLimitKeys.period(dateFrom, dateTo, month),
    queryFn: () => fetchMonthlyLimit(dateFrom, dateTo, month),
  })
}
