export interface SavingsGoal {
  id: string
  name: string
  emoji: string
  currentAmount: number
  effectiveCurrentAmount: number
  targetAmount: number
  currency: string
  linkedAccountId?: string | null
  linkedAccountLabel?: string | null
  targetDate?: string | null
}

export interface SavingsGoalInput {
  name: string
  emoji: string
  currentAmount: number
  targetAmount: number
  currency?: string
  linkedAccountId?: string | null
  targetDate?: string | null
}

export interface GoalAccountOption {
  id: string
  label: string
  balance: number
  currency: string
}
