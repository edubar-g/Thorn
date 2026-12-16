import { Target } from 'lucide-react'
import type { MouseEvent } from 'react'
import type { ExpandOrigin } from './corner-expand-overlay'

function getClickOrigin(event: MouseEvent<HTMLButtonElement>): ExpandOrigin {
  const rect = event.currentTarget.getBoundingClientRect()
  return {
    x: Math.round(rect.left + rect.width / 2),
    y: Math.round(rect.top + rect.height / 2),
  }
}

interface BubbleButtonProps {
  onOpen: (origin: ExpandOrigin) => void
  className?: string
}

export function AnalyticsBubble({
  onOpen,
  className = '',
}: BubbleButtonProps) {
  return (
    <button
      type="button"
      onClick={(event) => onOpen(getClickOrigin(event))}
      aria-label="Abrir actividad diaria del mes"
      title="Actividad diaria del mes"
      className={`frosted-glass-bubble h-9 w-9 rounded-full inline-flex items-center justify-center text-slate-900 hover:bg-white active:scale-95 transition-transform duration-150 cursor-pointer shrink-0 ${className}`}
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 20 20"
        fill="currentColor"
        aria-hidden="true"
      >
        <rect x="3" y="10" width="3.4" height="7" rx="1.4" />
        <rect x="8.3" y="3" width="3.4" height="14" rx="1.4" />
        <rect x="13.6" y="6.5" width="3.4" height="10.5" rx="1.4" />
      </svg>
    </button>
  )
}

export function PlanningBubble({
  onOpen,
  className = '',
}: BubbleButtonProps) {
  return (
    <button
      type="button"
      onClick={(event) => onOpen(getClickOrigin(event))}
      aria-label="Abrir metas y gastos recurrentes"
      title="Metas y gastos recurrentes"
      className={`frosted-glass-bubble h-9 w-9 rounded-full inline-flex items-center justify-center text-slate-900 hover:bg-white active:scale-95 transition-transform duration-150 cursor-pointer shrink-0 ${className}`}
    >
      <Target className="h-[17px] w-[17px]" strokeWidth={2.2} />
    </button>
  )
}
