/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { useEffect, useRef } from 'react'
import { focusHeading } from './components/chapters/goTo'
import { Header } from './components/ui/Header'
import { Footer } from './components/ui/ui'
import { ROUTES, useRoute } from './hooks/useRoute'
import { useTheme } from './hooks/useTheme'
import { How } from './pages/how/How'
import { Story } from './pages/story/Story'
import { readToken } from './theme/scene'

export default function App() {
  const route = useRoute()
  const theme = useTheme()
  const shown = useRef(route)
  useEffect(() => {
    window.scrollTo(0, 0)
    document.title = `${ROUTES[route].label} | Self-healing 5G core on Dell PowerEdge R9810`
    if (shown.current !== route) focusHeading(document)
    shown.current = route
  }, [route])
  // The phone's browser bar takes the page colour.
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', readToken('--color-page'))
  }, [theme])
  return (
    <>
      <Header route={route} />
      {route === 'how' ? <How /> : <Story />}
      <Footer />
    </>
  )
}
