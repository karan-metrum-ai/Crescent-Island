/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { useCallback, useSyncExternalStore } from 'react'

export function useMedia(query: string) {
  const watch = useCallback(
    (changed: () => void) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', changed)
      return () => list.removeEventListener('change', changed)
    },
    [query],
  )
  return useSyncExternalStore(watch, () => window.matchMedia(query).matches)
}

/** True when the visitor asked for less motion. */
export const useStillness = () => useMedia('(prefers-reduced-motion: reduce)')
