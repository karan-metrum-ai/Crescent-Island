/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { useSyncExternalStore } from 'react'

export type Route = 'story' | 'how'
export const ROUTES: Record<Route, { href: string; label: string }> = {
  story: { href: '#/', label: 'Story' },
  how: { href: '#/how-it-works', label: 'How it works' },
}

const watch = (changed: () => void) => {
  window.addEventListener('hashchange', changed)
  return () => window.removeEventListener('hashchange', changed)
}
export const useRoute = () =>
  useSyncExternalStore(watch, (): Route => (window.location.hash === ROUTES.how.href ? 'how' : 'story'))
