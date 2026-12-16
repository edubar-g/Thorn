export interface BudgetCategory {
  id: string
  name: string
  emoji: string
  limitAmount: number
  spentAmount: number
  currency: string
}

export interface BudgetCategoryInput {
  name: string
  emoji: string
  limitAmount: number
  currency?: string
}
