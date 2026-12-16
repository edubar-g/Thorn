import { X } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useBackHandler } from '../../lib/back-handler'
import { useScrollLock } from '../../lib/scroll-lock'

interface BottomSheetModalProps {
  open: boolean
  title: string
  subtitle?: string
  onClose: () => void
  children: ReactNode
}

export function BottomSheetModal({
  open,
  title,
  subtitle,
  onClose,
  children,
}: BottomSheetModalProps) {
  useBackHandler(open, onClose)
  useScrollLock(open)

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-slate-900/35 backdrop-blur-[2px] p-0 sm:p-4 touch-none overscroll-none"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md max-h-[90vh] overflow-y-auto overscroll-contain touch-pan-y rounded-t-3xl sm:rounded-2xl border-t sm:border border-slate-200 bg-white px-5 pt-2.5 pb-6 sm:p-6 pb-safe shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="sm:hidden mx-auto h-1 w-10 rounded-full bg-slate-200"
          aria-hidden="true"
        />

        <header className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-semibold text-slate-900 truncate">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-slate-500 truncate mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Cerrar ${title}`}
            className="h-8 w-8 rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-900 inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        {children}
      </div>
    </div>,
    document.body,
  )
}
