import { Link } from 'react-router-dom'
import { BankLogo } from '../../../components/ui/bank-logo'
import { Card } from '../../../components/ui/card'
import {
  SortableContainer,
  SortableItem,
} from '../../../components/ui/sortable-list'
import { useOrderedItems } from '../../../hooks/use-ordered-items'
import { formatMoney } from '../../../utils/format'
import type { AccountResponse } from '../types/account.types'
import { pickPrimaryBalance } from '../utils/balance.utils'

interface ConnectedBanksStripProps {
  accounts: AccountResponse[]
}

export function ConnectedBanksStrip({ accounts }: ConnectedBanksStripProps) {
  const { orderedItems, saveOrder } = useOrderedItems('accounts', accounts)

  if (orderedItems.length === 0) return null

  const mobileColsClass =
    orderedItems.length === 1
      ? 'grid-cols-1'
      : orderedItems.length === 2
        ? 'grid-cols-2'
        : 'grid-cols-3'

  return (
    <Card className="p-3.5 sm:p-5">
      <SortableContainer
        items={orderedItems}
        layout="grid"
        onReorder={saveOrder}
      >
        <div
          className={`grid ${mobileColsClass} sm:grid-cols-[repeat(auto-fit,minmax(200px,1fr))] auto-rows-fr gap-2 sm:gap-3`}
        >
          {orderedItems.map((account) => {
            const primaryBalance = pickPrimaryBalance(account)
            const currency =
              primaryBalance?.money?.currency || account.currency || 'EUR'

            return (
              <SortableItem key={account.id} id={account.id} className="min-w-0 h-full">
                <Link
                  to={`/transactions?accountId=${encodeURIComponent(account.id)}`}
                  draggable={false}
                  className="group rounded-xl border border-slate-200 account-card-sheen hover:border-slate-300 p-2.5 sm:px-3.5 sm:py-2.5 transition-all active:scale-95 flex flex-col justify-between sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3 min-w-0 h-full"
                >
                  <div className="flex items-start sm:items-center gap-1.5 sm:gap-2.5 min-w-0">
                    <BankLogo
                      bankName={account.bankName || account.displayName}
                      fallback="bank"
                      size="xs"
                    />
                    <p className="text-[11px] sm:text-xs font-semibold text-slate-900 leading-snug break-words min-w-0">
                      {account.displayName || account.bankName || 'Banco'}
                    </p>
                  </div>

                  <p className="text-xs sm:text-sm font-bold tracking-tight text-slate-900 tabular-nums sm:shrink-0">
                    {primaryBalance?.money
                      ? formatMoney(Number(primaryBalance.money.amount), currency)
                      : '—'}
                  </p>
                </Link>
              </SortableItem>
            )
          })}
        </div>
      </SortableContainer>
    </Card>
  )
}
