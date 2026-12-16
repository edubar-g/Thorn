import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import {
  CornerExpandOverlay,
  type ExpandOrigin,
} from '../../../components/ui/corner-expand-overlay'
import { SkeletonRows } from '../../../components/ui/feedback'
import { formatMoney, formatShortDay } from '../../../utils/format'
import { budgetsQueryOptions } from '../../budgets/api/budgets-api'
import { BudgetIcon } from '../../budgets/components/budget-icon'
import { periodTransactionsQueryOptions } from '../../transactions/api/transactions-api'
import {
  getSignedAmount,
  getTransactionDate,
  getTransactionTitle,
} from '../../transactions/utils/transaction.utils'
import { billingCyclesQueryOptions } from '../api/billing-cycles-api'
import {
  countElapsedDaysInRange,
  getCycleRange,
  resolveCurrentCyclePeriod,
  toIsoDate,
} from '../utils/billing-cycle.utils'
import { computeMonthlyMetrics } from '../utils/dashboard.utils'
import { DailySpendingChart } from './daily-spending-chart'
import { MonthSelector } from './month-selector'
import { TopMerchantsCard } from './top-merchants-card'

interface DailyActivityModalProps {
  open: boolean
  origin?: ExpandOrigin | null
  initialYear?: number
  initialMonth?: number
  onClose: () => void
}

const SHORT_MONTH_NAMES = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
]

function DailyActivityBody({
  initialYear,
  initialMonth,
  origin,
  onClose,
}: Omit<DailyActivityModalProps, 'open'>) {
  const [todayIso] = useState(() => toIsoDate(new Date()))
  const billingCyclesQuery = useQuery(billingCyclesQueryOptions())
  const billingCycles = useMemo(
    () => billingCyclesQuery.data ?? [],
    [billingCyclesQuery.data],
  )
  const currentPeriod = useMemo(
    () => resolveCurrentCyclePeriod(billingCycles),
    [billingCycles],
  )
  const [selectedYear, setSelectedYear] = useState(
    initialYear ?? currentPeriod.year,
  )
  const [selectedMonth, setSelectedMonth] = useState(
    initialMonth ?? currentPeriod.month,
  )

  const monthRange = useMemo(
    () => getCycleRange(selectedYear, selectedMonth, billingCycles),
    [selectedYear, selectedMonth, billingCycles],
  )
  const prevPeriod = useMemo(() => {
    const year = selectedMonth === 0 ? selectedYear - 1 : selectedYear
    const month = selectedMonth === 0 ? 11 : selectedMonth - 1
    return {
      year,
      month,
      range: getCycleRange(year, month, billingCycles),
      shortName: SHORT_MONTH_NAMES[month],
    }
  }, [selectedYear, selectedMonth, billingCycles])

  const isCurrentMonth =
    selectedYear === currentPeriod.year && selectedMonth === currentPeriod.month
  const shortMonthLabel = `${String(selectedMonth + 1).padStart(2, '0')}/${String(selectedYear).slice(-2)}`

  const transactionsQuery = useQuery(
    periodTransactionsQueryOptions(monthRange.dateFrom, monthRange.dateTo),
  )
  const prevTransactionsQuery = useQuery(
    periodTransactionsQueryOptions(
      prevPeriod.range.dateFrom,
      prevPeriod.range.dateTo,
    ),
  )
  const budgetsQuery = useQuery(
    budgetsQueryOptions(
      monthRange.dateFrom,
      monthRange.dateTo,
      monthRange.yearMonth,
    ),
  )

  const metrics = useMemo(() => {
    const items = (transactionsQuery.data ?? [])
      .filter((tx) => !tx.internalTransfer)
      .map((tx) => ({
        date: getTransactionDate(tx),
        title: getTransactionTitle(tx),
        signedAmount: getSignedAmount(tx),
        currency: tx.money?.currency || 'EUR',
      }))
    return computeMonthlyMetrics(items, monthRange.dateFrom, monthRange.dateTo)
  }, [transactionsQuery.data, monthRange.dateFrom, monthRange.dateTo])

  const prevDailyAverage = useMemo(() => {
    const prevItems = prevTransactionsQuery.data ?? []
    let prevExpenses = 0
    for (const tx of prevItems) {
      if (tx.internalTransfer) continue
      const signed = getSignedAmount(tx)
      if (signed < 0) prevExpenses += Math.abs(signed)
    }
    return prevPeriod.range.daysInMonth > 0
      ? prevExpenses / prevPeriod.range.daysInMonth
      : 0
  }, [prevTransactionsQuery.data, prevPeriod.range.daysInMonth])

  const elapsedDays = isCurrentMonth
    ? countElapsedDaysInRange(monthRange.dateFrom, monthRange.dateTo, todayIso)
    : monthRange.daysInMonth
  const dailyAverage = elapsedDays > 0 ? metrics.totalExpenses / elapsedDays : 0
  const deltaPct =
    prevDailyAverage > 0
      ? Math.round(((dailyAverage - prevDailyAverage) / prevDailyAverage) * 100)
      : null

  const categoryBreakdown = useMemo(() => {
    const budgets = (budgetsQuery.data ?? [])
      .map((budget) => ({
        id: budget.id,
        name: budget.name,
        emoji: budget.emoji,
        spent: Number(budget.spentAmount ?? 0),
      }))
      .filter((item) => item.spent > 0)
      .sort((a, b) => b.spent - a.spent)

    const totalCategorized = budgets.reduce((sum, item) => sum + item.spent, 0)
    const denominator =
      metrics.totalExpenses > 0 ? metrics.totalExpenses : totalCategorized

    return {
      items: budgets.map((item) => ({
        ...item,
        sharePct: denominator > 0 ? Math.round((item.spent / denominator) * 100) : 0,
      })),
      total: metrics.totalExpenses > 0 ? metrics.totalExpenses : totalCategorized,
    }
  }, [budgetsQuery.data, metrics.totalExpenses])

  const handlePrevMonth = () => {
    if (selectedMonth === 0) {
      setSelectedYear((y) => y - 1)
      setSelectedMonth(11)
    } else {
      setSelectedMonth((m) => m - 1)
    }
  }

  const handleNextMonth = () => {
    if (selectedMonth === 11) {
      setSelectedYear((y) => y + 1)
      setSelectedMonth(0)
    } else {
      setSelectedMonth((m) => m + 1)
    }
  }

  const handleResetMonth = () => {
    setSelectedYear(currentPeriod.year)
    setSelectedMonth(currentPeriod.month)
  }

  return (
    <CornerExpandOverlay
      open
      origin={origin}
      title="Actividad diaria"
      headerLeft={
        <MonthSelector
          label={monthRange.label}
          shortLabel={shortMonthLabel}
          isCurrentMonth={isCurrentMonth}
          onPrev={handlePrevMonth}
          onNext={handleNextMonth}
          onResetCurrent={handleResetMonth}
        />
      }
      onClose={onClose}
    >
      <div className="space-y-4">
        {transactionsQuery.isPending ? (
          <SkeletonRows count={4} />
        ) : (
          <>
            {/* 1. Pace & Peak Insights */}
            <section className="grid grid-cols-2 gap-2.5 sm:gap-4">
              <article className="rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4 flex flex-col justify-between gap-1">
                <span className="text-xs font-semibold text-slate-600">
                  Media diaria
                </span>
                <p className="text-sm sm:text-base font-semibold text-slate-900 tabular-nums">
                  {formatMoney(dailyAverage, metrics.currency)}
                </p>
                {deltaPct !== null ? (
                  <span
                    className={`text-[11px] font-medium tabular-nums ${
                      deltaPct <= 0 ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {deltaPct > 0 ? `+${deltaPct}` : deltaPct} % vs{' '}
                    {prevPeriod.shortName}
                  </span>
                ) : (
                  <span className="text-[11px] font-medium text-slate-500">
                    Sin datos en {prevPeriod.shortName}
                  </span>
                )}
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4 flex flex-col justify-between gap-1 min-w-0">
                <span className="text-xs font-semibold text-slate-600">
                  Día pico
                </span>
                <p
                  className={`text-sm sm:text-base font-semibold tabular-nums ${
                    metrics.peakDay ? 'text-rose-700' : 'text-slate-400'
                  }`}
                >
                  {metrics.peakDay
                    ? formatMoney(metrics.peakDay.amount, metrics.currency)
                    : '—'}
                </p>
                <span className="text-[11px] font-medium text-slate-600 truncate">
                  {metrics.peakDay
                    ? `${formatShortDay(metrics.peakDay.date)} · ${metrics.peakDay.topMerchant}`
                    : 'Sin gastos este mes'}
                </span>
              </article>
            </section>

            {/* 2. Daily Spending & Income Chart */}
            <div className="h-[250px] sm:h-[320px]">
              <DailySpendingChart
                data={metrics.dailySeries}
                currency={metrics.currency}
              />
            </div>

            {/* 3. Top 3 Expenses */}
            <TopMerchantsCard
              merchants={metrics.topMerchants}
              currency={metrics.currency}
              maxItems={3}
            />

            {/* 4. Category Distribution */}
            <section className="rounded-2xl border border-slate-200 bg-white px-4 py-2">
              <div className="py-2 flex items-center justify-between gap-2">
                <h2 className="text-xs font-semibold text-slate-900">
                  Por categoría
                </h2>
                <span className="text-[11px] font-medium text-slate-500 tabular-nums">
                  {formatMoney(categoryBreakdown.total, metrics.currency)} total
                </span>
              </div>

              {categoryBreakdown.items.length === 0 ? (
                <p className="py-5 text-center text-xs text-slate-500">
                  Asigna categorías a tus gastos para ver la distribución.
                </p>
              ) : (
                <div className="divide-y divide-slate-200">
                  {categoryBreakdown.items.map((item) => (
                    <div
                      key={item.id}
                      className="py-2.5 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <BudgetIcon value={item.emoji} name={item.name} size="sm" />
                        <span className="text-sm text-slate-900 truncate">
                          {item.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0">
                        <span className="text-[11px] font-medium text-slate-500 tabular-nums">
                          {item.sharePct} %
                        </span>
                        <span className="text-xs font-semibold text-slate-900 tabular-nums">
                          {formatMoney(item.spent, metrics.currency)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </CornerExpandOverlay>
  )
}

export function DailyActivityModal({
  open,
  origin,
  initialYear,
  initialMonth,
  onClose,
}: DailyActivityModalProps) {
  if (!open) return null
  return (
    <DailyActivityBody
      key={`${initialYear ?? 'cur'}-${initialMonth ?? 'cur'}`}
      origin={origin}
      initialYear={initialYear}
      initialMonth={initialMonth}
      onClose={onClose}
    />
  )
}
