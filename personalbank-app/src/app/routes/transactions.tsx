import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { EmptyState, ErrorBanner, SkeletonRows } from '../../components/ui/feedback'
import { accountsQueryOptions } from '../../features/accounts/api/accounts-api'
import {
  budgetAssignmentsQueryOptions,
  useAssignBudgetMutation,
} from '../../features/budgets/api/budget-assignments-api'
import { budgetsQueryOptions } from '../../features/budgets/api/budgets-api'
import {
  transactionSharesQueryOptions,
  useSetTransactionShareMutation,
} from '../../features/budgets/api/transaction-shares-api'
import {
  billingCyclesQueryOptions,
  useDeleteBillingCycleMutation,
  useMarkBillingCycleMutation,
} from '../../features/dashboard/api/billing-cycles-api'
import {
  transactionsInfiniteQueryOptions,
  useSetInternalTransferMutation,
} from '../../features/transactions/api/transactions-api'
import { TransactionDetailModal } from '../../features/transactions/components/transaction-detail-modal'
import {
  TransactionFiltersBar,
  type AccountFilterOption,
} from '../../features/transactions/components/transaction-filters'
import { TransactionList } from '../../features/transactions/components/transaction-list'
import type {
  TransactionDirection,
  TransactionFilters,
  TransactionResponse,
} from '../../features/transactions/types/transaction.types'
import {
  getTransactionKey,
  isExpense,
  isIncome,
  matchesSearch,
} from '../../features/transactions/utils/transaction.utils'

export function TransactionsRoute() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const [selectedTransaction, setSelectedTransaction] =
    useState<TransactionResponse | null>(null)

  const direction: TransactionDirection = useMemo(() => {
    const raw = searchParams.get('direction')
    if (raw === 'income' || raw === 'expense') return raw
    return 'all'
  }, [searchParams])

  const filters: TransactionFilters = useMemo(
    () => ({
      accountId: searchParams.get('accountId') || undefined,
      dateFrom: searchParams.get('dateFrom') || undefined,
      dateTo: searchParams.get('dateTo') || undefined,
      status: searchParams.get('status') || undefined,
    }),
    [searchParams],
  )

  const accountsQuery = useQuery(accountsQueryOptions())
  const transactionsQuery = useInfiniteQuery(
    transactionsInfiniteQueryOptions(filters),
  )
  const budgetsQuery = useQuery(budgetsQueryOptions())
  const assignmentsQuery = useQuery(budgetAssignmentsQueryOptions())
  const sharesQuery = useQuery(transactionSharesQueryOptions())
  const billingCyclesQuery = useQuery(billingCyclesQueryOptions())
  const assignBudgetMutation = useAssignBudgetMutation()
  const setTransactionShareMutation = useSetTransactionShareMutation()
  const markBillingCycleMutation = useMarkBillingCycleMutation()
  const deleteBillingCycleMutation = useDeleteBillingCycleMutation()
  const setInternalTransferMutation = useSetInternalTransferMutation()

  const budgets = useMemo(() => budgetsQuery.data ?? [], [budgetsQuery.data])
  const assignments = useMemo(
    () => assignmentsQuery.data ?? {},
    [assignmentsQuery.data],
  )
  const shares = useMemo(() => sharesQuery.data ?? {}, [sharesQuery.data])
  const billingCycles = useMemo(
    () => billingCyclesQuery.data ?? [],
    [billingCyclesQuery.data],
  )

  const accountOptions: AccountFilterOption[] = useMemo(
    () =>
      (accountsQuery.data ?? []).map((account) => ({
        id: account.id,
        label: [
          account.displayName || account.bankName || 'Cuenta',
          account.iban?.slice(-4),
        ]
          .filter(Boolean)
          .join(' · •••• '),
      })),
    [accountsQuery.data],
  )

  const allLoadedTransactions = useMemo(
    () =>
      (transactionsQuery.data?.pages ?? []).flatMap((page) => page.transactions),
    [transactionsQuery.data],
  )

  const filteredTransactions = useMemo(
    () =>
      allLoadedTransactions.filter((tx) => {
        if (direction === 'expense' && !isExpense(tx)) return false
        if (direction === 'income' && !isIncome(tx)) return false
        return matchesSearch(tx, search)
      }),
    [allLoadedTransactions, direction, search],
  )

  const handleFiltersChange = (next: TransactionFilters) => {
    const params = new URLSearchParams()
    if (next.accountId) params.set('accountId', next.accountId)
    if (next.dateFrom) params.set('dateFrom', next.dateFrom)
    if (next.dateTo) params.set('dateTo', next.dateTo)
    if (next.status) params.set('status', next.status)
    if (direction !== 'all') params.set('direction', direction)
    setSearchParams(params, { replace: true })
  }

  const handleDirectionChange = (nextDirection: TransactionDirection) => {
    const params = new URLSearchParams(searchParams)
    if (nextDirection === 'all') {
      params.delete('direction')
    } else {
      params.set('direction', nextDirection)
    }
    setSearchParams(params, { replace: true })
  }

  const handleReset = () => {
    setSearch('')
    setSearchParams({}, { replace: true })
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Movimientos
        </h1>
        {!transactionsQuery.isPending && (
          <span className="text-[11px] font-medium text-slate-600 tabular-nums">
            {filteredTransactions.length}{' '}
            {filteredTransactions.length === 1 ? 'resultado' : 'resultados'}
          </span>
        )}
      </header>

      <TransactionFiltersBar
        filters={filters}
        direction={direction}
        search={search}
        accounts={accountOptions}
        onFiltersChange={handleFiltersChange}
        onDirectionChange={handleDirectionChange}
        onSearchChange={setSearch}
        onReset={handleReset}
      />

      {transactionsQuery.isError && (
        <ErrorBanner
          title="Error al cargar movimientos"
          message={
            transactionsQuery.error instanceof Error
              ? transactionsQuery.error.message
              : undefined
          }
          onRetry={() => void transactionsQuery.refetch()}
        />
      )}

      {transactionsQuery.isPending ? (
        <SkeletonRows count={6} />
      ) : filteredTransactions.length === 0 ? (
        <EmptyState
          title="No se encontraron movimientos"
          description="Prueba a ampliar el rango de fechas, cambiar de cuenta o sincronizar tus cuentas desde la sección Cuentas."
        />
      ) : (
        <TransactionList
          transactions={filteredTransactions}
          categories={budgets}
          assignments={assignments}
          shares={shares}
          billingCycles={billingCycles}
          hasNextPage={Boolean(transactionsQuery.hasNextPage)}
          isFetchingNextPage={transactionsQuery.isFetchingNextPage}
          onLoadMore={() => void transactionsQuery.fetchNextPage()}
          onSelect={setSelectedTransaction}
          onAssignCategory={(txKey, budgetId) =>
            assignBudgetMutation.mutate({ txKey, budgetId })
          }
          onToggleCycleStart={(txKey, startDate, existingYearMonth) => {
            if (existingYearMonth) {
              deleteBillingCycleMutation.mutate(existingYearMonth)
            } else {
              markBillingCycleMutation.mutate({
                transactionKey: txKey,
                startDate,
              })
            }
          }}
        />
      )}

      <TransactionDetailModal
        transaction={selectedTransaction}
        myShare={
          selectedTransaction
            ? (shares[getTransactionKey(selectedTransaction)] ?? null)
            : null
        }
        isUpdatingTransfer={setInternalTransferMutation.isPending}
        isUpdatingShare={setTransactionShareMutation.isPending}
        onToggleInternalTransfer={(txKey, nextValue) => {
          setSelectedTransaction((current) =>
            current ? { ...current, internalTransfer: nextValue } : null,
          )
          setInternalTransferMutation.mutate({
            transactionKey: txKey,
            internalTransfer: nextValue,
          })
        }}
        onSaveShare={(txKey, amount) =>
          setTransactionShareMutation.mutate({ txKey, amount })
        }
        onClose={() => setSelectedTransaction(null)}
      />
    </div>
  )
}
