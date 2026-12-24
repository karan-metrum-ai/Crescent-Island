/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { useEffect } from 'react'
import { Header } from './components/ui/Header'
import { Footer } from './components/ui/ui'
import { ROUTES, useRoute } from './hooks/useRoute'
import { How } from './pages/how/How'
import { Story } from './pages/story/Story'

export default function App() {
  const route = useRoute()
  useEffect(() => {
    window.scrollTo(0, 0)
    document.title = `${ROUTES[route].label} | Self-healing 5G core on Dell PowerEdge R9810`
  }, [route])
  return (
    <>
      <Header route={route} />
      {route === 'how' ? <How /> : <Story />}
      <Footer />
    </>
  )
}
