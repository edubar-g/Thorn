export type RecurringFrequency = 'monthly' | 'quarterly' | 'yearly' | 'weekly'

export interface RecurringExpense {
  id: string
  name: string
  emoji: string
  amount: number
  currency: string
  frequency: RecurringFrequency
  billingDay: number | null
}

export interface RecurringExpenseInput {
  name: string
  emoji: string
  amount: number
  currency?: string
  frequency: RecurringFrequency
  billingDay?: number | null
}
