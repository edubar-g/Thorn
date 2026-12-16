import type { BillingCycleStart } from '../api/billing-cycles-api'

const MS_PER_DAY = 24 * 60 * 60 * 1000

const pad = (n: number) => String(n).padStart(2, '0')

export function toIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function toYearMonth(year: number, monthIndex: number): string {
  return `${year}-${pad(monthIndex + 1)}`
}

export function formatShortYearMonth(yearMonth: string): string {
  const [year, month] = yearMonth.split('-')
  if (!year || !month) return yearMonth
  return `${month}/${year.slice(-2)}`
}

function parseIsoUtc(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}

function addDaysIso(iso: string, days: number): string {
  const utc = parseIsoUtc(iso) + days * MS_PER_DAY
  const date = new Date(utc)
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`
}

function diffDaysInclusive(dateFrom: string, dateTo: string): number {
  const diff = Math.round((parseIsoUtc(dateTo) - parseIsoUtc(dateFrom)) / MS_PER_DAY)
  return Math.max(1, diff + 1)
}

export interface CycleRange {
  yearMonth: string
  dateFrom: string
  dateTo: string
  label: string
  daysInMonth: number
}

export function getCycleRange(
  year: number,
  monthIndex: number,
  cycles: BillingCycleStart[],
): CycleRange {
  const cycleByMonth = new Map(cycles.map((c) => [c.yearMonth, c.startDate]))

  const targetYm = toYearMonth(year, monthIndex)
  const nextYear = monthIndex === 11 ? year + 1 : year
  const nextMonth = monthIndex === 11 ? 0 : monthIndex + 1
  const nextYm = toYearMonth(nextYear, nextMonth)

  const first = new Date(year, monthIndex, 1)
  const last = new Date(year, monthIndex + 1, 0)

  const dateFrom = cycleByMonth.get(targetYm) ?? toIsoDate(first)
  const nextStart = cycleByMonth.get(nextYm)
  const dateTo = nextStart ? addDaysIso(nextStart, -1) : toIsoDate(last)

  const rawLabel = new Intl.DateTimeFormat('es-ES', {
    month: 'long',
    year: 'numeric',
  }).format(first)

  return {
    yearMonth: targetYm,
    dateFrom,
    dateTo,
    label: rawLabel.charAt(0).toUpperCase() + rawLabel.slice(1),
    daysInMonth: diffDaysInclusive(dateFrom, dateTo),
  }
}

export function resolveCurrentCyclePeriod(
  cycles: BillingCycleStart[],
  now: Date = new Date(),
): { year: number; month: number } {
  const todayIso = toIsoDate(now)
  const year = now.getFullYear()
  const month = now.getMonth()
  const cycleByMonth = new Map(cycles.map((c) => [c.yearMonth, c.startDate]))

  const nextYear = month === 11 ? year + 1 : year
  const nextMonth = month === 11 ? 0 : month + 1
  const nextStart = cycleByMonth.get(toYearMonth(nextYear, nextMonth))
  if (nextStart && todayIso >= nextStart) {
    return { year: nextYear, month: nextMonth }
  }

  const currentStart = cycleByMonth.get(toYearMonth(year, month))
  if (currentStart && todayIso < currentStart) {
    const prevYear = month === 0 ? year - 1 : year
    const prevMonth = month === 0 ? 11 : month - 1
    return { year: prevYear, month: prevMonth }
  }

  return { year, month }
}

export function countElapsedDaysInRange(
  dateFrom: string,
  dateTo: string,
  todayIso: string,
): number {
  const total = diffDaysInclusive(dateFrom, dateTo)
  if (todayIso < dateFrom) return 1
  if (todayIso >= dateTo) return total
  return diffDaysInclusive(dateFrom, todayIso)
}
