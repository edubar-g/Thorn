export interface DashboardTransactionItem {
  date: string
  title: string
  signedAmount: number
  currency: string
}

export interface DailySeriesPoint {
  day: string
  date: string
  expenses: number
  income: number
}

export interface MerchantSummary {
  name: string
  total: number
  count: number
  share: number
}

export interface PeakDaySummary {
  date: string
  amount: number
  topMerchant: string
}

export interface MonthlyMetrics {
  currency: string
  totalExpenses: number
  totalIncome: number
  netFlow: number
  transactionCount: number
  dailySeries: DailySeriesPoint[]
  topMerchants: MerchantSummary[]
  peakDay: PeakDaySummary | null
}

export function computeMonthlyMetrics(
  items: DashboardTransactionItem[],
  dateFrom: string,
  dateTo: string,
): MonthlyMetrics {
  const pad = (n: number) => String(n).padStart(2, '0')
  const [fromY, fromM, fromD] = dateFrom.split('-').map(Number)
  const [toY, toM, toD] = dateTo.split('-').map(Number)
  const startUtc = Date.UTC(fromY, fromM - 1, fromD)
  const endUtc = Date.UTC(toY, toM - 1, toD)
  const msPerDay = 24 * 60 * 60 * 1000

  const dailyMap = new Map<string, DailySeriesPoint>()
  for (let ts = startUtc; ts <= endUtc; ts += msPerDay) {
    const d = new Date(ts)
    const dayNum = d.getUTCDate()
    const date = `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(dayNum)}`
    dailyMap.set(date, { day: String(dayNum), date, expenses: 0, income: 0 })
  }

  let totalExpenses = 0
  let totalIncome = 0
  const merchantMap = new Map<string, { total: number; count: number }>()
  const dayTopMerchant = new Map<string, { title: string; amount: number }>()
  const currency = items.find((item) => item.currency)?.currency || 'EUR'

  for (const item of items) {
    const point = dailyMap.get(item.date)
    if (item.signedAmount < 0) {
      const expense = Math.abs(item.signedAmount)
      totalExpenses += expense
      if (point) {
        point.expenses += expense
        const currentDayTop = dayTopMerchant.get(item.date)
        if (!currentDayTop || expense > currentDayTop.amount) {
          dayTopMerchant.set(item.date, {
            title: item.title || 'Otros',
            amount: expense,
          })
        }
      }

      const key = item.title || 'Otros'
      const current = merchantMap.get(key) ?? { total: 0, count: 0 }
      current.total += expense
      current.count += 1
      merchantMap.set(key, current)
    } else if (item.signedAmount > 0) {
      totalIncome += item.signedAmount
      if (point) point.income += item.signedAmount
    }
  }

  const dailySeries = Array.from(dailyMap.values()).map((point) => ({
    ...point,
    expenses: Number(point.expenses.toFixed(2)),
    income: Number(point.income.toFixed(2)),
  }))

  let peakDay: PeakDaySummary | null = null
  for (const point of dailySeries) {
    if (point.expenses > 0 && (!peakDay || point.expenses > peakDay.amount)) {
      peakDay = {
        date: point.date,
        amount: point.expenses,
        topMerchant: dayTopMerchant.get(point.date)?.title ?? 'Otros',
      }
    }
  }

  const topMerchants: MerchantSummary[] = Array.from(merchantMap.entries())
    .sort((a, b) => b[1].total - a[1].total)
    .slice(0, 5)
    .map(([name, stats]) => ({
      name,
      total: stats.total,
      count: stats.count,
      share: totalExpenses > 0 ? (stats.total / totalExpenses) * 100 : 0,
    }))

  return {
    currency,
    totalExpenses,
    totalIncome,
    netFlow: totalIncome - totalExpenses,
    transactionCount: items.length,
    dailySeries,
    topMerchants,
    peakDay,
  }
}
