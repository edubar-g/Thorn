import { useEffect, useState, useSyncExternalStore } from 'react'

let nextLockId = 1
let activeLockIds: number[] = []
const listeners = new Set<() => void>()

let savedStyles: {
  htmlOverflow: string
  bodyOverflow: string
  htmlOverscroll: string
  bodyOverscroll: string
} | null = null

function emit() {
  for (const listener of listeners) {
    listener()
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot(): number[] {
  return activeLockIds
}

function applyDocumentLock() {
  const html = document.documentElement
  const body = document.body
  savedStyles = {
    htmlOverflow: html.style.overflow,
    bodyOverflow: body.style.overflow,
    htmlOverscroll: html.style.overscrollBehavior,
    bodyOverscroll: body.style.overscrollBehavior,
  }
  html.style.overflow = 'hidden'
  body.style.overflow = 'hidden'
  html.style.overscrollBehavior = 'none'
  body.style.overscrollBehavior = 'none'
}

function releaseDocumentLock() {
  if (!savedStyles) return
  const html = document.documentElement
  const body = document.body
  html.style.overflow = savedStyles.htmlOverflow
  body.style.overflow = savedStyles.bodyOverflow
  html.style.overscrollBehavior = savedStyles.htmlOverscroll
  body.style.overscrollBehavior = savedStyles.bodyOverscroll
  savedStyles = null
}

/**
 * Returns true while any modal, sheet, or full-screen overlay is locking scroll.
 */
export function isScrollLocked(): boolean {
  return activeLockIds.length > 0
}

/**
 * Ref-counted scroll lock for modals, bottom sheets, and overlays.
 * Safe for nested modals (e.g. BottomSheetModal over CornerExpandOverlay):
 * - Locks both <html> and <body> while at least one lock is active.
 * - Reports `hasNestedLock` when another modal is stacked on top of this one.
 */
export function useScrollLock(active: boolean): { hasNestedLock: boolean } {
  const [lockId] = useState(() => nextLockId++)
  const currentLocks = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)

  useEffect(() => {
    if (!active) return

    if (activeLockIds.length === 0) {
      applyDocumentLock()
    }
    activeLockIds = [...activeLockIds, lockId]
    emit()

    return () => {
      activeLockIds = activeLockIds.filter((id) => id !== lockId)
      if (activeLockIds.length === 0) {
        releaseDocumentLock()
      }
      emit()
    }
  }, [active, lockId])

  const myIndex = active ? currentLocks.indexOf(lockId) : -1
  const hasNestedLock = myIndex !== -1 && myIndex < currentLocks.length - 1

  return { hasNestedLock }
}
