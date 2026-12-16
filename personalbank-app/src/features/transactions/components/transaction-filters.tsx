import { ListFilter, RotateCcw, Search } from 'lucide-react'
import { useState } from 'react'
import { Card } from '../../../components/ui/card'
import type {
  TransactionDirection,
  TransactionFilters,
} from '../types/transaction.types'

export interface AccountFilterOption {
  id: string
  label: string
}

interface TransactionFiltersBarProps {
  filters: TransactionFilters
  direction: TransactionDirection
  search: string
  accounts: AccountFilterOption[]
  onFiltersChange: (next: TransactionFilters) => void
  onDirectionChange: (value: TransactionDirection) => void
  onSearchChange: (value: string) => void
  onReset: () => void
}

export function TransactionFiltersBar({
  filters,
  direction,
  search,
  accounts,
  onFiltersChange,
  onDirectionChange,
  onSearchChange,
  onReset,
}: TransactionFiltersBarProps) {
  const [filtersOpen, setFiltersOpen] = useState(false)

  const activeFilterCount = [
    filters.accountId,
    filters.dateFrom,
    filters.dateTo,
    filters.status,
    direction !== 'all' ? direction : null,
  ].filter(Boolean).length

  const hasActiveFilters = activeFilterCount > 0 || Boolean(search.trim())

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2.5">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar"
            aria-label="Buscar comercio, concepto o referencia"
            className="w-full rounded-full border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-xs focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15"
          />
        </div>

        <button
          type="button"
          onClick={() => setFiltersOpen((open) => !open)}
          aria-expanded={filtersOpen}
          aria-label="Mostrar u ocultar filtros"
          title="Filtros"
          className={`relative h-10 w-10 rounded-full border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
            filtersOpen || activeFilterCount > 0
              ? 'border-slate-900 bg-slate-100 text-slate-900'
              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <ListFilter className="h-4 w-4" />
          {activeFilterCount > 0 && (
            <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-slate-900 text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {filtersOpen && (
        <Card className="p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <select
              aria-label="Tipo de movimiento"
              value={direction}
              onChange={(e) =>
                onDirectionChange(e.target.value as TransactionDirection)
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/15"
            >
              <option value="all">Ingresos y gastos</option>
              <option value="expense">Solo gastos</option>
              <option value="income">Solo ingresos</option>
            </select>

            <select
              aria-label="Cuenta"
              value={filters.accountId ?? ''}
              onChange={(e) =>
                onFiltersChange({
                  ...filters,
                  accountId: e.target.value || undefined,
                })
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/15"
            >
              <option value="">Todas las cuentas</option>
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Estado"
              value={filters.status ?? ''}
              onChange={(e) =>
                onFiltersChange({
                  ...filters,
                  status: e.target.value || undefined,
                })
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/15"
            >
              <option value="">Todos los estados</option>
              <option value="BOOK">Contabilizado (BOOK)</option>
              <option value="PDNG">Pendiente (PDNG)</option>
            </select>

            <div className="flex items-center gap-2">
              <input
                type="date"
                aria-label="Fecha desde"
                value={filters.dateFrom ?? ''}
                onChange={(e) =>
                  onFiltersChange({
                    ...filters,
                    dateFrom: e.target.value || undefined,
                  })
                }
                className="w-1/2 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-900 focus:border-slate-900 focus:bg-white focus:outline-none"
              />
              <input
                type="date"
                aria-label="Fecha hasta"
                value={filters.dateTo ?? ''}
                onChange={(e) =>
                  onFiltersChange({
                    ...filters,
                    dateTo: e.target.value || undefined,
                  })
                }
                className="w-1/2 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-900 focus:border-slate-900 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {hasActiveFilters && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Limpiar filtros
              </button>
            </div>
          )}
        </Card>
      )}
    </div>
  )
}
