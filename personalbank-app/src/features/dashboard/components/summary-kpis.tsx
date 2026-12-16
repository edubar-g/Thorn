import { Link } from 'react-router-dom'
import { formatMoney, formatSignedMoney } from '../../../utils/format'

interface SummaryKpisProps {
  totalIncome: number
  totalExpenses: number
  netFlow: number
  currency: string
  dateFrom: string
  dateTo: string
}

export function SummaryKpis({
  totalIncome,
  totalExpenses,
  netFlow,
  currency,
  dateFrom,
  dateTo,
}: SummaryKpisProps) {
  const baseQuery = `dateFrom=${encodeURIComponent(dateFrom)}&dateTo=${encodeURIComponent(dateTo)}`

  return (
    <section className="space-y-2.5 sm:space-y-3">
      <div className="grid grid-cols-2 items-stretch gap-2.5 sm:gap-3">
        <Link
          to={`/transactions?${baseQuery}&direction=income`}
          className="h-full rounded-2xl border border-slate-200 bg-white hover:border-slate-300 p-4 sm:p-5 flex flex-col justify-between gap-1.5 transition-all duration-150 active:scale-95 min-w-0"
        >
          <span className="text-xs font-semibold text-slate-600">Ingresos</span>
          <p className="text-xl sm:text-2xl font-bold tracking-tight text-emerald-700 tabular-nums truncate">
            {formatMoney(totalIncome, currency)}
          </p>
        </Link>

        <Link
          to={`/transactions?${baseQuery}&direction=expense`}
          className="h-full rounded-2xl border border-slate-200 bg-white hover:border-slate-300 p-4 sm:p-5 flex flex-col justify-between gap-1.5 transition-all duration-150 active:scale-95 min-w-0"
        >
          <span className="text-xs font-semibold text-slate-600">Gastos</span>
          <p className="text-xl sm:text-2xl font-bold tracking-tight text-rose-700 tabular-nums truncate">
            {formatMoney(totalExpenses, currency)}
          </p>
        </Link>
      </div>

      <Link
        to={`/transactions?${baseQuery}`}
        className="w-full rounded-2xl border border-slate-200 bg-white hover:border-slate-300 px-4 py-3 sm:px-5 sm:py-3.5 flex items-center justify-between gap-3 transition-all duration-150 active:scale-[0.99]"
      >
        <span className="text-xs font-semibold text-slate-600">
          Balance del mes
        </span>
        <p
          className={`text-sm sm:text-base font-bold tabular-nums ${
            netFlow >= 0 ? 'text-emerald-700' : 'text-rose-700'
          }`}
        >
          {formatSignedMoney(netFlow, currency)}
        </p>
      </Link>
    </section>
  )
}
