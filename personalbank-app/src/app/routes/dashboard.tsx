import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowRight, Building2 } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnalyticsBubble, PlanningBubble } from '../../components/ui/analytics-bubble'
import type { ExpandOrigin } from '../../components/ui/corner-expand-overlay'
import { EmptyState, ErrorBanner, SkeletonRows } from '../../components/ui/feedback'
import { PullToRefresh } from '../../components/ui/pull-to-refresh'
import { accountsQueryOptions } from '../../features/accounts/api/accounts-api'
import { ConnectedBanksStrip } from '../../features/accounts/components/connected-banks-strip'
import { pickPrimaryBalance } from '../../features/accounts/utils/balance.utils'
import {
  budgetAssignmentsQueryOptions,
  useAssignBudgetMutation,
} from '../../features/budgets/api/budget-assignments-api'
import { budgetsQueryOptions } from '../../features/budgets/api/budgets-api'
import {
  transactionSharesKeys,
  transactionSharesQueryOptions,
} from '../../features/budgets/api/transaction-shares-api'
import {
  BudgetsWidget,
  type BudgetsWidgetHandle,
} from '../../features/budgets/components/budgets-widget'
import {
  billingCyclesKeys,
  billingCyclesQueryOptions,
} from '../../features/dashboard/api/billing-cycles-api'
import { monthlyLimitQueryOptions } from '../../features/dashboard/api/monthly-limit-api'
import { DailyActivityModal } from '../../features/dashboard/components/daily-activity-modal'
import { MonthSelector } from '../../features/dashboard/components/month-selector'
import { PlanningModal } from '../../features/dashboard/components/planning-modal'
import {
  RecentExpensesCard,
  type RecentExpenseItem,
} from '../../features/dashboard/components/recent-expenses-card'
import { RemainingBalanceHero } from '../../features/dashboard/components/remaining-balance-hero'
import { SummaryKpis } from '../../features/dashboard/components/summary-kpis'
import {
  getCycleRange,
  resolveCurrentCyclePeriod,
} from '../../features/dashboard/utils/billing-cycle.utils'
import { computeMonthlyMetrics } from '../../features/dashboard/utils/dashboard.utils'
import { GoalsPanel } from '../../features/goals/components/goals-panel'
import type { GoalAccountOption } from '../../features/goals/types/goal.types'
import { InstallmentsPanel } from '../../features/installments/components/installments-panel'
import { RecurringExpensesPanel } from '../../features/recurring/components/recurring-expenses-panel'
import { periodTransactionsQueryOptions } from '../../features/transactions/api/transactions-api'
import {
  getSignedAmount,
  getTransactionDate,
  getTransactionKey,
  getTransactionTitle,
} from '../../features/transactions/utils/transaction.utils'

export function DashboardRoute() {
  const queryClient = useQueryClient()
  const billingCyclesQuery = useQuery(billingCyclesQueryOptions())
  const billingCycles = useMemo(
    () => billingCyclesQuery.data ?? [],
    [billingCyclesQuery.data],
  )
  const currentPeriod = useMemo(
    () => resolveCurrentCyclePeriod(billingCycles),
    [billingCycles],
  )
  const [manualPeriod, setManualPeriod] = useState<{
    year: number
    month: number
  } | null>(null)
  const selectedYear = manualPeriod?.year ?? currentPeriod.year
  const selectedMonth = manualPeriod?.month ?? currentPeriod.month
  const [refreshing, setRefreshing] = useState(false)
  const budgetsWidgetRef = useRef<BudgetsWidgetHandle>(null)
  const [dailyActivityState, setDailyActivityState] = useState<{
    open: boolean
    origin: ExpandOrigin | null
  }>({ open: false, origin: null })
  const [planningState, setPlanningState] = useState<{
    open: boolean
    origin: ExpandOrigin | null
  }>({ open: false, origin: null })

  const monthRange = useMemo(
    () => getCycleRange(selectedYear, selectedMonth, billingCycles),
    [selectedYear, selectedMonth, billingCycles],
  )

  const isCurrentMonth =
    selectedYear === currentPeriod.year && selectedMonth === currentPeriod.month
  const shortMonthLabel = `${String(selectedMonth + 1).padStart(2, '0')}/${String(selectedYear).slice(-2)}`

  const accountsQuery = useQuery(accountsQueryOptions())
  const transactionsQuery = useQuery(
    periodTransactionsQueryOptions(monthRange.dateFrom, monthRange.dateTo),
  )
  const budgetsQuery = useQuery(
    budgetsQueryOptions(
      monthRange.dateFrom,
      monthRange.dateTo,
      monthRange.yearMonth,
    ),
  )
  const monthlyLimitQuery = useQuery(
    monthlyLimitQueryOptions(
      monthRange.dateFrom,
      monthRange.dateTo,
      monthRange.yearMonth,
    ),
  )
  const assignmentsQuery = useQuery(budgetAssignmentsQueryOptions())
  const sharesQuery = useQuery(transactionSharesQueryOptions())
  const assignBudgetMutation = useAssignBudgetMutation()

  const accounts = useMemo(
    () => accountsQuery.data ?? [],
    [accountsQuery.data],
  )
  const transactions = useMemo(
    () => transactionsQuery.data ?? [],
    [transactionsQuery.data],
  )
  const budgets = useMemo(() => budgetsQuery.data ?? [], [budgetsQuery.data])
  const assignments = useMemo(
    () => assignmentsQuery.data ?? {},
    [assignmentsQuery.data],
  )
  const shares = useMemo(() => sharesQuery.data ?? {}, [sharesQuery.data])

  const goalAccountOptions: GoalAccountOption[] = useMemo(
    () =>
      accounts.map((account) => {
        const primary = pickPrimaryBalance(account)
        const shortIban = account.iban
          ? `•••• ${account.iban.replace(/\s+/g, '').slice(-4)}`
          : null
        return {
          id: account.id,
          label: [
            account.displayName || account.bankName || 'Cuenta',
            shortIban,
          ]
            .filter(Boolean)
            .join(' · '),
          balance: Number(primary?.money?.amount ?? 0),
          currency: primary?.money?.currency || account.currency || 'EUR',
        }
      }),
    [accounts],
  )

  const metrics = useMemo(() => {
    const items = transactions
      .filter((tx) => !tx.internalTransfer)
      .map((tx) => ({
        date: getTransactionDate(tx),
        title: getTransactionTitle(tx),
        signedAmount: getSignedAmount(tx),
        currency: tx.money?.currency || 'EUR',
      }))
    return computeMonthlyMetrics(items, monthRange.dateFrom, monthRange.dateTo)
  }, [transactions, monthRange.dateFrom, monthRange.dateTo])

  const budgetedDailySeries = useMemo(() => {
    const activeBudgetIds = new Set(budgets.map((budget) => budget.id))
    const items = transactions
      .filter((tx) => {
        if (tx.internalTransfer) return false
        const assignedBudgetId = assignments[getTransactionKey(tx)]
        return Boolean(assignedBudgetId && activeBudgetIds.has(assignedBudgetId))
      })
      .map((tx) => {
        const txKey = getTransactionKey(tx)
        const signed = getSignedAmount(tx)
        const share = shares[txKey]
        const effectiveSigned =
          signed < 0 && share != null ? -Math.abs(share) : signed
        return {
          date: getTransactionDate(tx),
          title: getTransactionTitle(tx),
          signedAmount: effectiveSigned,
          currency: tx.money?.currency || 'EUR',
        }
      })
    return computeMonthlyMetrics(items, monthRange.dateFrom, monthRange.dateTo)
      .dailySeries
  }, [
    transactions,
    budgets,
    assignments,
    shares,
    monthRange.dateFrom,
    monthRange.dateTo,
  ])

  const recentExpenses: RecentExpenseItem[] = useMemo(() => {
    const expenses: RecentExpenseItem[] = []
    for (const tx of transactions) {
      if (tx.internalTransfer) continue
      const signedAmount = getSignedAmount(tx)
      if (signedAmount >= 0) continue
      expenses.push({
        key: getTransactionKey(tx),
        title: getTransactionTitle(tx),
        date: getTransactionDate(tx),
        signedAmount,
        currency: tx.money?.currency || metrics.currency,
        accountName: tx.accountName,
        bankName: tx.bankName,
      })
      if (expenses.length >= 4) break
    }
    return expenses
  }, [transactions, metrics.currency])

  const handleAssignCategory = (txKey: string, budgetId: string | null) => {
    assignBudgetMutation.mutate({ txKey, budgetId })
  }

  const handlePrevMonth = () => {
    if (selectedMonth === 0) {
      setManualPeriod({ year: selectedYear - 1, month: 11 })
    } else {
      setManualPeriod({ year: selectedYear, month: selectedMonth - 1 })
    }
  }

  const handleNextMonth = () => {
    if (selectedMonth === 11) {
      setManualPeriod({ year: selectedYear + 1, month: 0 })
    } else {
      setManualPeriod({ year: selectedYear, month: selectedMonth + 1 })
    }
  }

  const handleResetMonth = () => {
    setManualPeriod(null)
  }

  const handleRefreshDashboard = async () => {
    setRefreshing(true)
    try {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['accounts'] }),
        queryClient.invalidateQueries({ queryKey: ['transactions'] }),
        queryClient.invalidateQueries({ queryKey: ['budgets'] }),
        queryClient.invalidateQueries({ queryKey: ['budget-assignments'] }),
        queryClient.invalidateQueries({ queryKey: transactionSharesKeys.all }),
        queryClient.invalidateQueries({ queryKey: ['goals'] }),
        queryClient.invalidateQueries({ queryKey: ['recurring-expenses'] }),
        queryClient.invalidateQueries({ queryKey: ['installments'] }),
        queryClient.invalidateQueries({ queryKey: ['monthly-limit'] }),
        queryClient.invalidateQueries({ queryKey: billingCyclesKeys.all }),
      ])
    } finally {
      setRefreshing(false)
    }
  }

  const isLoading = accountsQuery.isPending || transactionsQuery.isPending
  const hasError = accountsQuery.isError || transactionsQuery.isError

  const monthlyLimitAmount =
    monthlyLimitQuery.data?.limitAmount != null
      ? Number(monthlyLimitQuery.data.limitAmount)
      : null
  const monthlyRemainingAmount =
    monthlyLimitQuery.data?.remainingAmount != null
      ? Number(monthlyLimitQuery.data.remainingAmount)
      : null
  const limitCurrency = monthlyLimitQuery.data?.currency || metrics.currency

  const handleRemainingArcAction = () => {
    if (budgets.length === 0) {
      budgetsWidgetRef.current?.openCreate()
    } else {
      budgetsWidgetRef.current?.scrollIntoView()
    }
  }

  return (
    <>
      {/* Mobile Floating Centered Month Pill (aligned with top-right bubbles) */}
      <div className="md:hidden fixed top-0 inset-x-0 z-30 pt-safe px-3.5 mt-2 grid grid-cols-[80px_1fr_80px] items-center gap-2 pointer-events-none">
        <div aria-hidden="true" />
        <div className="flex justify-center pointer-events-auto">
          <MonthSelector
            variant="floating"
            label={monthRange.label}
            shortLabel={shortMonthLabel}
            isCurrentMonth={isCurrentMonth}
            onPrev={handlePrevMonth}
            onNext={handleNextMonth}
            onResetCurrent={handleResetMonth}
          />
        </div>
        <div aria-hidden="true" />
      </div>

      <PullToRefresh
        enabled
        isRefreshing={refreshing}
        onRefresh={handleRefreshDashboard}
      >
        <div className="flex flex-col gap-4 sm:gap-5">
          {/* Desktop Header Controls */}
          <div className="hidden md:flex items-center justify-end gap-2.5">
            <MonthSelector
              label={monthRange.label}
              shortLabel={shortMonthLabel}
              isCurrentMonth={isCurrentMonth}
              onPrev={handlePrevMonth}
              onNext={handleNextMonth}
              onResetCurrent={handleResetMonth}
            />
            <AnalyticsBubble
              onOpen={(origin) => setDailyActivityState({ open: true, origin })}
            />
            <div className="xl:hidden">
              <PlanningBubble
                onOpen={(origin) => setPlanningState({ open: true, origin })}
              />
            </div>
          </div>

        {hasError && (
          <ErrorBanner
            title="No se pudo cargar el resumen"
            message="Comprueba que el backend Spring Boot esté activo."
            onRetry={() => {
              void accountsQuery.refetch()
              void transactionsQuery.refetch()
            }}
          />
        )}

        <div className="grid grid-cols-1 xl:grid-cols-[260px_minmax(0,1fr)_260px] gap-5 items-start">
          <aside className="hidden xl:block xl:sticky xl:top-5">
            <GoalsPanel
              accounts={goalAccountOptions}
              currency={metrics.currency}
            />
          </aside>

          <div className="flex flex-col gap-4 sm:gap-5 min-w-0">
            {isLoading ? (
              <SkeletonRows count={4} />
            ) : accounts.length === 0 && transactions.length === 0 ? (
              <>
                <BudgetsWidget
                  ref={budgetsWidgetRef}
                  dateFrom={monthRange.dateFrom}
                  dateTo={monthRange.dateTo}
                  month={monthRange.yearMonth}
                  currency={metrics.currency}
                />
                <EmptyState
                  icon={<Building2 className="h-6 w-6 text-slate-900" />}
                  title="Aún no tienes cuentas conectadas"
                  description="Conecta tu primera cuenta bancaria a través de Enable Banking para ver tu saldo y controlar tus gastos del mes."
                  action={
                    <Link
                      to="/accounts"
                      className="inline-flex items-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white transition-colors"
                    >
                      Ir a Cuentas
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  }
                />
              </>
            ) : (
              <>
                <div className="order-1 space-y-3 sm:space-y-4">
                  <RemainingBalanceHero
                    limitAmount={monthlyLimitAmount}
                    remainingAmount={monthlyRemainingAmount}
                    currency={limitCurrency}
                    dailySeries={budgetedDailySeries}
                    isCurrentMonth={isCurrentMonth}
                    onAction={handleRemainingArcAction}
                  />

                  <SummaryKpis
                    totalIncome={metrics.totalIncome}
                    totalExpenses={metrics.totalExpenses}
                    netFlow={metrics.netFlow}
                    currency={metrics.currency}
                    dateFrom={monthRange.dateFrom}
                    dateTo={monthRange.dateTo}
                  />
                </div>

                <div className="order-2">
                  <ConnectedBanksStrip accounts={accounts} />
                </div>

                <div className="order-3">
                  <BudgetsWidget
                    ref={budgetsWidgetRef}
                    dateFrom={monthRange.dateFrom}
                    dateTo={monthRange.dateTo}
                    month={monthRange.yearMonth}
                    currency={metrics.currency}
                  />
                </div>

                <div className="order-4">
                  <RecentExpensesCard
                    expenses={recentExpenses}
                    categories={budgets}
                    assignments={assignments}
                    monthLabel={monthRange.label}
                    viewAllTo={`/transactions?dateFrom=${monthRange.dateFrom}&dateTo=${monthRange.dateTo}`}
                    onAssignCategory={handleAssignCategory}
                  />
                </div>
              </>
            )}
          </div>

          <aside className="hidden xl:block xl:sticky xl:top-5 space-y-5">
            <RecurringExpensesPanel currency={metrics.currency} />
            <InstallmentsPanel currency={metrics.currency} />
          </aside>
        </div>

        <DailyActivityModal
          open={dailyActivityState.open}
          origin={dailyActivityState.origin}
          initialYear={selectedYear}
          initialMonth={selectedMonth}
          onClose={() => setDailyActivityState((s) => ({ ...s, open: false }))}
        />

        <PlanningModal
          open={planningState.open}
          origin={planningState.origin}
          onClose={() => setPlanningState((s) => ({ ...s, open: false }))}
        />
      </div>
    </PullToRefresh>
    </>
  )
}
