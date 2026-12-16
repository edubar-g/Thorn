import { Card } from '../../../components/ui/card'
import { formatMoney } from '../../../utils/format'
import type { MerchantSummary } from '../utils/dashboard.utils'

interface TopMerchantsCardProps {
  merchants: MerchantSummary[]
  currency: string
  maxItems?: number
}

export function TopMerchantsCard({
  merchants,
  currency,
  maxItems = 3,
}: TopMerchantsCardProps) {
  const visible = merchants.slice(0, maxItems)

  return (
    <Card className="p-4 sm:p-5 flex flex-col gap-3 h-full">
      <div className="flex items-center justify-between gap-2 shrink-0">
        <h2 className="text-xs font-semibold text-slate-900">
          Principales gastos
        </h2>
        {visible.length > 0 && (
          <span className="text-[11px] font-medium text-slate-500 tabular-nums">
            Top {visible.length} del mes
          </span>
        )}
      </div>

      {visible.length === 0 ? (
        <p className="text-sm text-slate-500 py-6 text-center my-auto">
          No hay gastos registrados en este mes.
        </p>
      ) : (
        <ul className="space-y-3 flex-1 min-h-0">
          {visible.map((merchant) => (
            <li key={merchant.name} className="space-y-1">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-slate-900 truncate">
                  {merchant.name}
                </span>
                <span className="text-xs font-semibold text-slate-900 tabular-nums shrink-0">
                  {formatMoney(merchant.total, currency)}
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-rose-700"
                  style={{
                    width: `${Math.min(100, Math.max(4, merchant.share))}%`,
                  }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
                <span>
                  {merchant.count}{' '}
                  {merchant.count === 1 ? 'operación' : 'operaciones'}
                </span>
                <span className="tabular-nums">
                  {merchant.share.toFixed(1).replace('.', ',')} % del total
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
