/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { useSyncExternalStore } from 'react'

export type Theme = 'dell-light' | 'dell-dark'
const KEY = 'theme'

// index.html sets the first theme before the page paints, so <html data-theme> is the one source of truth.
const watch = (changed: () => void) => {
  const observer = new MutationObserver(changed)
  observer.observe(document.documentElement, { attributeFilter: ['data-theme'] })
  return () => observer.disconnect()
}
const read = (): Theme => (document.documentElement.dataset.theme === 'dell-dark' ? 'dell-dark' : 'dell-light')

export const useTheme = () => useSyncExternalStore(watch, read)

export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  try {
    localStorage.setItem(KEY, theme)
  } catch {
    // Private windows can refuse storage. The choice then lasts until the page closes.
  }
}
