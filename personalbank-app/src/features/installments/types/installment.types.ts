export interface Installment {
  id: string
  name: string
  emoji: string
  totalAmount: number
  totalInstallments: number
  paidInstallments: number
  billingDay?: number | null
  currency: string
  monthlyAmount: number
  remainingAmount: number
}

export interface InstallmentInput {
  name: string
  emoji: string
  totalAmount: number
  totalInstallments: number
  paidInstallments: number
  billingDay?: number | null
  currency: string
}
