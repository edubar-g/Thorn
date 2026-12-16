import { useSyncExternalStore } from 'react'

let splashDone = false
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot() {
  return splashDone
}

export function markSplashDone() {
  if (splashDone) return
  splashDone = true
  for (const listener of listeners) {
    listener()
  }
}

export function useSplashDone(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}
