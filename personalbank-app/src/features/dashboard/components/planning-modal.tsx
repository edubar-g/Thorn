import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import {
  CornerExpandOverlay,
  type ExpandOrigin,
} from '../../../components/ui/corner-expand-overlay'
import { accountsQueryOptions } from '../../accounts/api/accounts-api'
import { pickPrimaryBalance } from '../../accounts/utils/balance.utils'
import { GoalsPanel } from '../../goals/components/goals-panel'
import type { GoalAccountOption } from '../../goals/types/goal.types'
import { InstallmentsPanel } from '../../installments/components/installments-panel'
import { RecurringExpensesPanel } from '../../recurring/components/recurring-expenses-panel'

interface PlanningModalProps {
  open: boolean
  origin?: ExpandOrigin | null
  onClose: () => void
}

export function PlanningModal({
  open,
  origin,
  onClose,
}: PlanningModalProps) {
  const accountsQuery = useQuery({
    ...accountsQueryOptions(),
    enabled: open,
  })

  const goalAccountOptions: GoalAccountOption[] = useMemo(
    () =>
      (accountsQuery.data ?? []).map((account) => {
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
    [accountsQuery.data],
  )

  const currency = goalAccountOptions[0]?.currency || 'EUR'

  return (
    <CornerExpandOverlay
      open={open}
      origin={origin}
      title="Metas y recurrentes"
      onClose={onClose}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-start">
        <GoalsPanel accounts={goalAccountOptions} currency={currency} />
        <RecurringExpensesPanel currency={currency} />
        <InstallmentsPanel currency={currency} />
      </div>
    </CornerExpandOverlay>
  )
}
