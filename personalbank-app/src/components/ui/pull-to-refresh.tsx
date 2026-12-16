import { ArrowDown, RefreshCw } from 'lucide-react'
import { useRef, useState, type ReactNode, type TouchEvent } from 'react'
import { isScrollLocked } from '../../lib/scroll-lock'

const TRIGGER_THRESHOLD = 64
const MAX_PULL = 104

interface PullToRefreshProps {
  enabled: boolean
  isRefreshing: boolean
  onRefresh: () => void | Promise<void>
  children: ReactNode
}

export function PullToRefresh({
  enabled,
  isRefreshing,
  onRefresh,
  children,
}: PullToRefreshProps) {
  const startYRef = useRef<number | null>(null)
  const startXRef = useRef<number | null>(null)
  const pullingRef = useRef(false)
  const [pullDistance, setPullDistance] = useState(0)

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    if (!enabled || isRefreshing || isScrollLocked()) return
    if (document.body.dataset.dndDragging === 'true') return
    if (window.scrollY > 2) return
    const touch = event.touches[0]
    if (!touch) return
    startYRef.current = touch.clientY
    startXRef.current = touch.clientX
    pullingRef.current = false
  }

  const handleTouchMove = (event: TouchEvent<HTMLDivElement>) => {
    if (startYRef.current === null || startXRef.current === null) return
    if (!enabled || isRefreshing || isScrollLocked()) return
    if (document.body.dataset.dndDragging === 'true') {
      startYRef.current = null
      startXRef.current = null
      pullingRef.current = false
      setPullDistance(0)
      return
    }
    const touch = event.touches[0]
    if (!touch) return

    const deltaY = touch.clientY - startYRef.current
    const deltaX = Math.abs(touch.clientX - startXRef.current)

    if (!pullingRef.current) {
      if (deltaY <= 8 || deltaX > deltaY) {
        if (deltaX > 12 || deltaY < -6) {
          startYRef.current = null
          startXRef.current = null
        }
        return
      }
      if (window.scrollY > 2) {
        startYRef.current = null
        startXRef.current = null
        return
      }
      pullingRef.current = true
    }

    if (deltaY > 0) {
      const damped = Math.min(MAX_PULL, deltaY * 0.45)
      setPullDistance(damped)
    } else {
      setPullDistance(0)
    }
  }

  const handleTouchEnd = () => {
    const shouldTrigger = pullingRef.current && pullDistance >= TRIGGER_THRESHOLD
    startYRef.current = null
    startXRef.current = null
    pullingRef.current = false
    setPullDistance(0)

    if (shouldTrigger && enabled && !isRefreshing) {
      void onRefresh()
    }
  }

  const isReady = pullDistance >= TRIGGER_THRESHOLD
  const showIndicator = isRefreshing || pullDistance > 6
  const indicatorHeight = isRefreshing ? 48 : Math.round(pullDistance)

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
    >
      <div
        className="md:hidden overflow-hidden transition-[height,opacity] duration-200 flex items-center justify-center"
        style={{
          height: showIndicator ? `${indicatorHeight}px` : '0px',
          opacity: showIndicator ? 1 : 0,
        }}
        aria-live="polite"
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm">
          {isRefreshing ? (
            <>
              <RefreshCw className="h-3.5 w-3.5 text-slate-900 animate-spin" />
              <span>Actualizando datos...</span>
            </>
          ) : (
            <>
              <ArrowDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                  isReady ? 'rotate-180 text-slate-900' : 'text-slate-400'
                }`}
              />
              <span>
                {isReady ? 'Suelta para actualizar' : 'Desliza para actualizar'}
              </span>
            </>
          )}
        </div>
      </div>

      {children}
    </div>
  )
}
