/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { lazy, useEffect, useRef, useState } from 'react'
import { Lazy3D } from '../../components/ui/Lazy3D'
import { useMedia } from '../../hooks/useMedia'
import type { ServerView } from '../../three/r9810/views'
import styles from './Inside.module.css'

const ServerScene = lazy(() => import('../../three/r9810/ServerScene'))

const STEPS: { view: ServerView; title: string; text: string; does: string[] }[] = [
  {
    view: 'open',
    title: 'The network and its repair crew share one server',
    text: 'The 5G sites, their signals and the AI that watches them all run inside one PowerEdge R9810.',
    does: [],
  },
  {
    view: 'xeon',
    title: 'Intel Xeon 7 runs the network',
    text: '192 cores carry everything except the language model.',
    does: ['A full 5G core for each site', 'Logs, metrics and past incidents', 'Knowledge search, sped up by Intel AMX', 'The agents and the tools they use'],
  },
  {
    view: 'gpu',
    title: 'Intel Crescent Island does the thinking',
    text: 'Every question the agents ask goes to one card with 160 GB of memory.',
    does: ['Reads the symptoms and suggests a cause', 'Weighs the evidence from each check', 'Answers all agents and all sites in one batch'],
  },
]

export function Inside() {
  const [active, setActive] = useState(0)
  const steps = useRef<HTMLOListElement>(null)
  const stacked = useMedia('(max-width: 860px)')

  useEffect(() => {
    if (!steps.current) return
    const items = [...steps.current.children]
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setActive(items.indexOf(entry.target))),
      // The line a step must cross: mid-screen, or just under the model when it sits on top.
      { rootMargin: stacked ? '-78% 0px -22% 0px' : '-55% 0px -45% 0px' },
    )
    items.forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [stacked])

  return (
    <section className={styles.inside} aria-label="Inside the server">
      <Lazy3D label={`Illustration of the open server. ${STEPS[active].title}.`} className={styles.stage}>
        <ServerScene view={STEPS[active].view} />
      </Lazy3D>
      <ol ref={steps} className={styles.steps}>
        {STEPS.map(({ title, text, does }, i) => (
          <li key={title} data-chapter={title} data-active={i === active || undefined}>
            <div>
              <h2>{title}</h2>
              <p>{text}</p>
              {does.length > 0 && <ul>{does.map((item) => <li key={item}>{item}</li>)}</ul>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
