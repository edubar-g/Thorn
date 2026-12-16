import { ArrowDownLeft, ArrowUpRight, Building2 } from 'lucide-react'
import { useState } from 'react'

const BANK_LOGOS: Array<{ match: string; src: string }> = [
  { match: 'revolut', src: '/banks/revolut.png' },
  { match: 'unicaja', src: '/banks/unicaja.png' },
  { match: 'trade republic', src: '/banks/trade-republic.png' },
  { match: 'traderepublic', src: '/banks/trade-republic.png' },
  { match: 'myinvestor', src: '/banks/myinvestor.png' },
  { match: 'my investor', src: '/banks/myinvestor.png' },
]

function getBankLogoSrc(bankName?: string | null): string | null {
  if (!bankName) return null
  const normalized = bankName.trim().toLowerCase()
  for (const entry of BANK_LOGOS) {
    if (normalized.includes(entry.match)) {
      return entry.src
    }
  }
  return null
}

const SIZE_CLASSES = {
  xs: 'h-6 w-6 sm:h-7 sm:w-7 rounded-lg',
  sm: 'h-8 w-8 rounded-lg',
  md: 'h-9 w-9 rounded-xl',
  lg: 'h-7 w-7 sm:h-10 sm:w-10 rounded-lg sm:rounded-xl',
} as const

const FALLBACK_ICON_CLASSES = {
  xs: 'h-3 w-3 sm:h-3.5 sm:w-3.5',
  sm: 'h-4 w-4',
  md: 'h-4 w-4',
  lg: 'h-3.5 w-3.5 sm:h-5 sm:w-5',
} as const

interface BankLogoProps {
  bankName?: string | null
  isDebit?: boolean
  fallback?: 'arrow' | 'bank'
  size?: 'xs' | 'sm' | 'md' | 'lg'
}

export function BankLogo({
  bankName,
  isDebit = true,
  fallback = 'arrow',
  size = 'sm',
}: BankLogoProps) {
  const src = getBankLogoSrc(bankName)
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const showImage = Boolean(src && failedSrc !== src)

  const boxSize = SIZE_CLASSES[size]
  const iconSize = FALLBACK_ICON_CLASSES[size]

  if (showImage && src) {
    return (
      <div
        className={`${boxSize} bg-white border border-slate-200 overflow-hidden flex items-center justify-center shrink-0 p-0.5`}
        title={bankName ?? undefined}
      >
        <img
          src={src}
          alt={bankName || 'Banco'}
          className="h-full w-full object-contain rounded-[4px]"
          loading="lazy"
          onError={() => setFailedSrc(src)}
        />
      </div>
    )
  }

  if (fallback === 'bank') {
    return (
      <div
        className={`${boxSize} bg-white border border-slate-200 flex items-center justify-center text-slate-800 shrink-0`}
        title={bankName ?? undefined}
      >
        <Building2 className={iconSize} />
      </div>
    )
  }

  return (
    <div
      className={`${boxSize} flex items-center justify-center shrink-0 ${
        isDebit
          ? 'bg-rose-50 text-rose-600'
          : 'bg-emerald-50 text-emerald-600'
      }`}
    >
      {isDebit ? (
        <ArrowUpRight className={iconSize} />
      ) : (
        <ArrowDownLeft className={iconSize} />
      )}
    </div>
  )
}
