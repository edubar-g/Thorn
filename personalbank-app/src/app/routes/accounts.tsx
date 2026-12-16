import { useQuery } from '@tanstack/react-query'
import { Building2, Plus, RefreshCw } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { EmptyState, ErrorBanner, SkeletonRows } from '../../components/ui/feedback'
import {
  SortableContainer,
  SortableItem,
} from '../../components/ui/sortable-list'
import { useOrderedItems } from '../../hooks/use-ordered-items'
import {
  accountsQueryOptions,
  useSyncAllAccountsMutation,
  useUpdateAccountDisplayNameMutation,
} from '../../features/accounts/api/accounts-api'
import { AccountCard } from '../../features/accounts/components/account-card'
import { summarizeBalancesByCurrency } from '../../features/accounts/utils/balance.utils'
import { ConnectBankModal } from '../../features/connections/components/connect-bank-modal'
import { formatMoney } from '../../utils/format'

function formatCountdown(targetIso: string | null, nowMs: number): string | null {
  if (!targetIso) return null
  const diffMs = new Date(targetIso).getTime() - nowMs
  if (!Number.isFinite(diffMs) || diffMs <= 0) return null
  const totalMinutes = Math.ceil(diffMs / 60_000)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  if (hours > 0 && minutes > 0) return `${hours}h ${minutes}m`
  if (hours > 0) return `${hours}h`
  return `${minutes}m`
}

export function AccountsRoute() {
  const [connectOpen, setConnectOpen] = useState(false)
  const [renamingAccountId, setRenamingAccountId] = useState<string | null>(null)
  const [nowMs, setNowMs] = useState(() => Date.now())

  const accountsQuery = useQuery(accountsQueryOptions())
  const syncAllMutation = useSyncAllAccountsMutation()
  const renameMutation = useUpdateAccountDisplayNameMutation()

  const accounts = useMemo(() => accountsQuery.data ?? [], [accountsQuery.data])
  const { orderedItems: orderedAccounts, saveOrder: saveAccountsOrder } =
    useOrderedItems('accounts', accounts)
  const balancesByCurrency = useMemo(
    () => summarizeBalancesByCurrency(accounts),
    [accounts],
  )
  const primaryTotal = balancesByCurrency[0]

  // Derive global sync quota summary across all connected accounts
  const syncSummary = useMemo(() => {
    if (accounts.length === 0) {
      return {
        remaining: 0,
        max: 4,
        resetCountdown: null as string | null,
        syncableIds: [] as string[],
      }
    }

    let minRemaining = Number.POSITIVE_INFINITY
    let maxQuota = 4
    let earliestResetIso: string | null = null
    const syncableIds: string[] = []

    for (const account of accounts) {
      const maxSyncs = account.syncQuota?.maxSyncs ?? 4
      maxQuota = maxSyncs
      const resetAt = account.syncQuota?.windowResetAt ?? null
      const countdown = formatCountdown(resetAt, nowMs)
      const remaining =
        resetAt && !countdown
          ? maxSyncs
          : (account.syncQuota?.remainingSyncs ?? maxSyncs)

      if (remaining < minRemaining) {
        minRemaining = remaining
      }
      if (remaining > 0) {
        syncableIds.push(account.id)
      }
      if (resetAt && countdown) {
        if (
          !earliestResetIso ||
          new Date(resetAt).getTime() < new Date(earliestResetIso).getTime()
        ) {
          earliestResetIso = resetAt
        }
      }
    }

    return {
      remaining: Number.isFinite(minRemaining) ? minRemaining : maxQuota,
      max: maxQuota,
      resetCountdown: formatCountdown(earliestResetIso, nowMs),
      syncableIds,
    }
  }, [accounts, nowMs])

  useEffect(() => {
    if (!syncSummary.resetCountdown) return
    const timer = window.setInterval(() => setNowMs(Date.now()), 60_000)
    return () => window.clearInterval(timer)
  }, [syncSummary.resetCountdown])

  const handleGlobalSync = () => {
    if (syncSummary.syncableIds.length === 0 || syncAllMutation.isPending) return
    syncAllMutation.mutate(syncSummary.syncableIds)
  }

  const handleRename = (accountId: string, displayName: string | null) => {
    setRenamingAccountId(accountId)
    renameMutation.mutate(
      { accountId, displayName },
      {
        onSettled: () => setRenamingAccountId(null),
      },
    )
  }

  const quotaPillTone =
    syncSummary.remaining === 0
      ? 'bg-rose-50 text-rose-700'
      : syncSummary.remaining === 1
        ? 'bg-amber-500/15 text-amber-700'
        : 'bg-emerald-700/10 text-emerald-700'

  return (
    <div className="space-y-5">
      {/* Header with Global Sync + Connect pills */}
      <header className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Cuentas
        </h1>

        <div className="flex items-center gap-1.5 shrink-0">
          {accounts.length > 0 && (
            <button
              type="button"
              disabled={
                syncAllMutation.isPending || syncSummary.syncableIds.length === 0
              }
              onClick={handleGlobalSync}
              aria-label="Sincronizar todas las cuentas"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed px-3 py-1.5 text-xs font-semibold text-slate-900 transition-colors active:scale-95 cursor-pointer"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${
                  syncAllMutation.isPending ? 'animate-spin' : ''
                }`}
              />
              <span>
                {syncAllMutation.isPending ? 'Sincronizando...' : 'Sincronizar'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setConnectOpen(true)}
            className="inline-flex items-center gap-1 rounded-full bg-slate-900 hover:bg-slate-800 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors active:scale-95 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Conectar</span>
          </button>
        </div>
      </header>

      {syncAllMutation.isError && (
        <ErrorBanner
          title="No se pudieron sincronizar las cuentas"
          message={
            syncAllMutation.error instanceof Error
              ? syncAllMutation.error.message
              : undefined
          }
        />
      )}

      {accountsQuery.isError && (
        <ErrorBanner
          title="Error al obtener las cuentas"
          onRetry={() => void accountsQuery.refetch()}
        />
      )}

      {accountsQuery.isPending ? (
        <SkeletonRows count={3} />
      ) : accounts.length === 0 ? (
        <EmptyState
          icon={<Building2 className="h-6 w-6 text-slate-900" />}
          title="No hay cuentas conectadas"
          description="Vincula tu banco mediante Enable Banking para importar tus saldos y movimientos automáticamente."
          action={
            <button
              type="button"
              onClick={() => setConnectOpen(true)}
              className="inline-flex items-center gap-2 rounded-full bg-slate-900 hover:bg-slate-800 px-4 py-2.5 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Conectar primer banco
            </button>
          }
        />
      ) : (
        <>
          {/* Open Centered Patrimonio Total Hero */}
          <section className="relative pt-5 pb-3 flex flex-col items-center text-center">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-3 h-24 w-44 rounded-full bg-slate-900/5 blur-2xl"
            />
            <span className="relative z-10 text-xs font-semibold text-slate-600">
              Patrimonio total
            </span>
            <p className="relative z-10 text-4xl font-bold tracking-tight text-slate-900 tabular-nums mt-2">
              {primaryTotal
                ? formatMoney(primaryTotal.amount, primaryTotal.currency)
                : formatMoney(0, 'EUR')}
            </p>
            {balancesByCurrency.length > 1 && (
              <div className="relative z-10 flex flex-wrap justify-center gap-1.5 mt-2">
                {balancesByCurrency.slice(1).map((entry) => (
                  <span
                    key={entry.currency}
                    className="text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-full px-2.5 py-0.5 tabular-nums"
                  >
                    {formatMoney(entry.amount, entry.currency)}
                  </span>
                ))}
              </div>
            )}
            <div className="relative z-10 mt-3 flex flex-wrap items-center justify-center gap-1.5 text-[11px] font-medium text-slate-600">
              <span>
                {accounts.length}{' '}
                {accounts.length === 1
                  ? 'cuenta conectada'
                  : 'cuentas conectadas'}
              </span>
              <span className="text-slate-400" aria-hidden="true">
                ·
              </span>
              <span
                className={`inline-flex items-center rounded-full px-2 py-0.5 font-semibold tabular-nums ${quotaPillTone}`}
              >
                {syncSummary.remaining}/{syncSummary.max} syncs hoy
              </span>
              {syncSummary.resetCountdown && (
                <>
                  <span className="text-slate-400" aria-hidden="true">
                    ·
                  </span>
                  <span className="tabular-nums">
                    Reinicio {syncSummary.resetCountdown}
                  </span>
                </>
              )}
            </div>
          </section>

          {/* Clean Full-Width Stacked Account Cards (2 cols on lg desktop) */}
          <SortableContainer
            items={orderedAccounts}
            layout="grid"
            onReorder={saveAccountsOrder}
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 auto-rows-fr gap-2.5 sm:gap-4">
              {orderedAccounts.map((account) => (
                <SortableItem
                  key={account.id}
                  id={account.id}
                  className="h-full min-w-0"
                >
                  <AccountCard
                    account={account}
                    isRenaming={renamingAccountId === account.id}
                    onRename={handleRename}
                  />
                </SortableItem>
              ))}
            </div>
          </SortableContainer>
        </>
      )}

      <ConnectBankModal
        open={connectOpen}
        onClose={() => setConnectOpen(false)}
      />
    </div>
  )
}
