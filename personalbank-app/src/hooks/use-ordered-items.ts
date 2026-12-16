import { useCallback, useEffect, useMemo, useState } from 'react'

const STORAGE_PREFIX = 'personalbank:order:'
const ORDER_CHANGE_EVENT = 'personalbank:order-change'

function readOrder(key: string): string[] {
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${key}`)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : []
  } catch {
    return []
  }
}

function writeOrder(key: string, ids: string[]): void {
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(ids))
    window.dispatchEvent(
      new CustomEvent(ORDER_CHANGE_EVENT, { detail: { key, ids } }),
    )
  } catch {
    // Ignore storage quota / private mode failures.
  }
}

export function useOrderedItems<T extends { id: string }>(
  storageKey: string,
  items: T[],
) {
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    readOrder(storageKey),
  )

  useEffect(() => {
    const handleCustom = (event: Event) => {
      const detail = (event as CustomEvent<{ key: string; ids: string[] }>)
        .detail
      if (detail?.key === storageKey) {
        setSavedIds(detail.ids)
      }
    }
    const handleStorage = (event: StorageEvent) => {
      if (event.key === `${STORAGE_PREFIX}${storageKey}`) {
        setSavedIds(readOrder(storageKey))
      }
    }
    window.addEventListener(ORDER_CHANGE_EVENT, handleCustom)
    window.addEventListener('storage', handleStorage)
    return () => {
      window.removeEventListener(ORDER_CHANGE_EVENT, handleCustom)
      window.removeEventListener('storage', handleStorage)
    }
  }, [storageKey])

  const orderedItems = useMemo(() => {
    if (savedIds.length === 0 || items.length <= 1) return items
    const positionById = new Map(savedIds.map((id, index) => [id, index]))
    return [...items].sort((a, b) => {
      const posA = positionById.get(a.id) ?? Number.MAX_SAFE_INTEGER
      const posB = positionById.get(b.id) ?? Number.MAX_SAFE_INTEGER
      return posA - posB
    })
  }, [items, savedIds])

  const saveOrder = useCallback(
    (nextIds: string[]) => {
      setSavedIds(nextIds)
      writeOrder(storageKey, nextIds)
    },
    [storageKey],
  )

  return { orderedItems, saveOrder }
}
