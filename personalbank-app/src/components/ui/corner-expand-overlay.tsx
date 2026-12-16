import { X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useBackHandler } from '../../lib/back-handler'
import { useScrollLock } from '../../lib/scroll-lock'

export interface ExpandOrigin {
  x: number
  y: number
}

interface CornerExpandOverlayProps {
  open: boolean
  origin?: ExpandOrigin | null
  title: string
  headerLeft?: ReactNode
  onClose: () => void
  children: ReactNode
}

function CornerExpandOverlayContent({
  title,
  headerLeft,
  onClose,
  children,
}: Omit<CornerExpandOverlayProps, 'open' | 'origin'>) {
  const [closing, setClosing] = useState(false)
  const closedRef = useRef(false)
  const closeTimerRef = useRef<number | null>(null)

  const finishClose = useCallback(() => {
    if (closedRef.current) return
    closedRef.current = true
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
    onClose()
  }, [onClose])

  const handleClose = useCallback(() => {
    if (closing || closedRef.current) return
    setClosing(true)
    closeTimerRef.current = window.setTimeout(finishClose, 260)
  }, [closing, finishClose])

  useBackHandler(true, handleClose)
  const { hasNestedLock } = useScrollLock(true)

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleClose])

  return createPortal(
    <div
      className="fixed inset-0 z-50 pointer-events-auto"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      {/* Subtle scrim */}
      <div
        className={`absolute inset-0 bg-slate-900/20 ${
          closing ? 'scrim-fade-out' : 'scrim-fade-in'
        }`}
        onClick={handleClose}
      />

      {/* Full-screen surface expanding from the top-right corner */}
      <div
        onAnimationEnd={(event) => {
          if (closing && event.target === event.currentTarget) {
            finishClose()
          }
        }}
        className={`relative h-full w-full bg-slate-50 text-slate-900 flex flex-col overflow-hidden will-change-transform shadow-2xl ${
          closing ? 'corner-expand-out' : 'corner-expand-in'
        }`}
      >
        <header className="pt-safe border-b border-slate-200 bg-white shrink-0">
          <div className="flex items-center justify-between gap-3 px-4 sm:px-6 h-14">
            <div className="flex items-center gap-3 min-w-0">
              <h2 className="text-base sm:text-lg font-semibold text-slate-900 truncate">
                {title}
              </h2>
              {headerLeft}
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label={`Cerrar ${title}`}
              className="h-9 w-9 rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-900 inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </header>

        <div
          className={`flex-1 px-4 sm:px-6 py-4 sm:py-6 pb-safe overscroll-contain ${
            hasNestedLock ? 'overflow-hidden' : 'overflow-y-auto'
          }`}
        >
          <div className="max-w-4xl mx-auto w-full">{children}</div>
        </div>
      </div>
    </div>,
    document.body,
  )
}

export function CornerExpandOverlay({
  open,
  title,
  headerLeft,
  onClose,
  children,
}: CornerExpandOverlayProps) {
  if (!open) return null
  return (
    <CornerExpandOverlayContent
      title={title}
      headerLeft={headerLeft}
      onClose={onClose}
    >
      {children}
    </CornerExpandOverlayContent>
  )
}
