export function formatMoney(amount: number, currency = 'EUR'): string {
  try {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(amount)
  } catch {
    return `${amount.toFixed(2)} ${currency}`
  }
}

export function formatSignedMoney(amount: number, currency = 'EUR'): string {
  const formatted = formatMoney(Math.abs(amount), currency)
  if (amount < 0) return `-${formatted}`
  if (amount > 0) return `+${formatted}`
  return formatted
}

export function formatDate(dateIso?: string | null): string {
  if (!dateIso) return '—'
  const date = new Date(dateIso.length === 10 ? `${dateIso}T00:00:00` : dateIso)
  if (Number.isNaN(date.getTime())) return dateIso
  return new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export function formatShortDay(dateIso: string): string {
  const date = new Date(`${dateIso}T00:00:00`)
  if (Number.isNaN(date.getTime())) return dateIso
  return new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: 'short',
  }).format(date)
}

export function formatDayGroupHeader(dayKey: string): string {
  if (!dayKey || dayKey === 'unknown') return 'Sin fecha'
  const date = new Date(`${dayKey}T00:00:00`)
  if (Number.isNaN(date.getTime())) return dayKey

  const isSameYear = date.getFullYear() === new Date().getFullYear()
  const formatted = new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: 'short',
    ...(isSameYear ? {} : { year: 'numeric' }),
  }).format(date)

  return formatted.replace(/\./g, '')
}

export function formatIban(iban?: string | null): string {
  if (!iban) return 'Sin IBAN'
  return iban.replace(/(.{4})/g, '$1 ').trim()
}

export function formatMaskedIban(iban?: string | null): string {
  if (!iban) return 'Sin IBAN'
  const compact = iban.replace(/\s+/g, '')
  if (compact.length <= 12) return formatIban(compact)
  return `${compact.slice(0, 4)} ${compact.slice(4, 8)} •••• ${compact.slice(-4)}`
}

export function getMonthRange(year: number, monthIndex: number): {
  dateFrom: string
  dateTo: string
  label: string
  daysInMonth: number
} {
  const first = new Date(year, monthIndex, 1)
  const last = new Date(year, monthIndex + 1, 0)
  const pad = (n: number) => String(n).padStart(2, '0')
  const dateFrom = `${first.getFullYear()}-${pad(first.getMonth() + 1)}-${pad(first.getDate())}`
  const dateTo = `${last.getFullYear()}-${pad(last.getMonth() + 1)}-${pad(last.getDate())}`
  const label = new Intl.DateTimeFormat('es-ES', {
    month: 'long',
    year: 'numeric',
  }).format(first)

  return {
    dateFrom,
    dateTo,
    label: label.charAt(0).toUpperCase() + label.slice(1),
    daysInMonth: last.getDate(),
  }
}

export function daysUntil(dateIso?: string | null): number | null {
  if (!dateIso) return null
  const target = new Date(dateIso).getTime()
  if (Number.isNaN(target)) return null
  return Math.ceil((target - Date.now()) / (1000 * 60 * 60 * 24))
}
