import { useQuery } from '@tanstack/react-query'
import { CalendarClock, Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Card } from '../../../components/ui/card'
import {
  SortableContainer,
  SortableItem,
} from '../../../components/ui/sortable-list'
import { useOrderedItems } from '../../../hooks/use-ordered-items'
import { formatMoney } from '../../../utils/format'
import {
  installmentsQueryOptions,
  useCreateInstallmentMutation,
  useDeleteInstallmentMutation,
  useUpdateInstallmentMutation,
} from '../api/installments-api'
import type { Installment, InstallmentInput } from '../types/installment.types'
import { resolveInstallmentIcon } from '../utils/installment-icons'
import { InstallmentFormModal } from './installment-form-modal'

interface InstallmentsPanelProps {
  currency?: string
}

export function InstallmentsPanel({
  currency = 'EUR',
}: InstallmentsPanelProps) {
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Installment | null>(null)

  const installmentsQuery = useQuery(installmentsQueryOptions())
  const createMutation = useCreateInstallmentMutation()
  const updateMutation = useUpdateInstallmentMutation()
  const deleteMutation = useDeleteInstallmentMutation()

  const items = useMemo(
    () => installmentsQuery.data ?? [],
    [installmentsQuery.data],
  )
  const { orderedItems, saveOrder } = useOrderedItems('installments', items)

  const monthlyTotal = useMemo(
    () =>
      orderedItems.reduce(
        (acc, item) =>
          item.paidInstallments < item.totalInstallments
            ? acc + Number(item.monthlyAmount)
            : acc,
        0,
      ),
    [orderedItems],
  )

  const handleSave = (input: InstallmentInput, existingId?: string) => {
    if (existingId) {
      updateMutation.mutate({ id: existingId, input })
    } else {
      createMutation.mutate(input)
    }
  }

  return (
    <section className="space-y-2.5">
      <div className="flex items-center justify-between gap-2 px-0.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <CalendarClock className="h-4 w-4 text-slate-900 shrink-0" />
          <h2 className="text-xs font-semibold text-slate-900 truncate">
            Plazos
          </h2>
        </div>
        {orderedItems.length > 0 && (
          <span className="text-xs font-semibold text-slate-900 tabular-nums shrink-0">
            {formatMoney(monthlyTotal, currency)} / mes
          </span>
        )}
      </div>

      {orderedItems.length > 0 && (
        <Card className="px-4 py-1">
          <SortableContainer
            items={orderedItems}
            layout="vertical"
            onReorder={saveOrder}
          >
            <div className="divide-y divide-slate-200">
              {orderedItems.map((item) => {
                const Icon = resolveInstallmentIcon(item.emoji, item.name)
                const progress =
                  item.totalInstallments > 0
                    ? Math.min(
                        100,
                        (item.paidInstallments / item.totalInstallments) * 100,
                      )
                    : 0

                return (
                  <SortableItem key={item.id} id={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(item)
                        setModalOpen(true)
                      }}
                      className="w-full text-left py-3 space-y-2 cursor-pointer transition-opacity active:opacity-75"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <div className="h-9 w-9 rounded-xl bg-slate-100 border border-slate-200 text-slate-900 flex items-center justify-center shrink-0">
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-slate-900 truncate">
                              {item.name}
                            </p>
                            <p className="text-[11px] font-medium text-slate-600 tabular-nums truncate">
                              Cuota {item.paidInstallments} de{' '}
                              {item.totalInstallments} ·{' '}
                              {formatMoney(
                                Number(item.remainingAmount),
                                item.currency,
                              )}{' '}
                              rest.
                            </p>
                          </div>
                        </div>
                        <span className="text-sm font-semibold text-slate-900 tabular-nums shrink-0">
                          {formatMoney(
                            Number(item.monthlyAmount),
                            item.currency,
                          )}
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-slate-900 transition-all duration-300"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </button>
                  </SortableItem>
                )
              })}
            </div>
          </SortableContainer>
        </Card>
      )}

      <button
        type="button"
        onClick={() => {
          setEditing(null)
          setModalOpen(true)
        }}
        className="w-full rounded-xl border border-dashed border-slate-200 bg-slate-50 hover:border-slate-900 hover:bg-slate-100 py-2.5 px-3 flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
      >
        <Plus className="h-4 w-4" />
        <span>Nuevo plazo</span>
      </button>

      <InstallmentFormModal
        open={modalOpen}
        initialInstallment={editing}
        currency={currency}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        onDelete={(id) => deleteMutation.mutate(id)}
      />
    </section>
  )
}
