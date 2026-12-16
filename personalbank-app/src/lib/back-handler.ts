import { useEffect, useRef } from 'react'

type BackHandlerEntry = {
  id: number
  onBack: () => void
}

let nextId = 1
const stack: BackHandlerEntry[] = []

/**
 * Invokes the topmost registered back handler (LIFO).
 * Returns true if a modal/overlay consumed the back gesture.
 */
export function consumeTopBackHandler(): boolean {
  const top = stack[stack.length - 1]
  if (!top) return false
  top.onBack()
  return true
}

/**
 * Registers a back-gesture handler while `active` is true.
 * Handlers are resolved in LIFO order so nested sheets close before
 * full-screen overlays, which close before route history pops.
 */
export function useBackHandler(active: boolean, onBack: () => void): void {
  const onBackRef = useRef(onBack)
  useEffect(() => {
    onBackRef.current = onBack
  }, [onBack])

  useEffect(() => {
    if (!active) return
    const entry: BackHandlerEntry = {
      id: nextId++,
      onBack: () => onBackRef.current(),
    }
    stack.push(entry)
    return () => {
      const idx = stack.findIndex((item) => item.id === entry.id)
      if (idx !== -1) {
        stack.splice(idx, 1)
      }
    }
  }, [active])
}
