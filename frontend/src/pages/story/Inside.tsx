/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { lazy, useEffect, useRef, useState } from 'react'
import { Lazy3D } from '../../components/ui/Lazy3D'
import type { ServerView } from '../../three/r9810/views'
import styles from './Inside.module.css'

const ServerScene = lazy(() => import('../../three/r9810/ServerScene'))

const STEPS: { view: ServerView; title: string; text: string; does: string[] }[] = [
  {
    view: 'open',
    title: 'The network and its repair crew share one server',
    text: 'The design puts the 5G sites, their signals and the AI that watches them inside one PowerEdge R9810. The first run used one site.',
    does: [],
  },
  {
    view: 'xeon',
    title: 'Intel Xeon 7 runs the network',
    text: 'Its 192 cores carry everything except the language model.',
    does: ['A full 5G core for each site', 'Logs, metrics and past incidents', 'Knowledge search, sped up by Intel AMX', 'The agents and the tools they use'],
  },
  {
    view: 'gpu',
    title: 'Intel Crescent Island does the thinking',
    text: 'Every question the agents ask goes to one card with 160 GB of memory.',
    does: ['Reads the symptoms and suggests a cause', 'Weighs the evidence from each check', 'Serves many agents and sites together, in one batch'],
  },
]

/**
 * The model fills the screen with the three captions in a row beneath it. Scrolling moves a mark for
 * each step past the pinned view, which picks the camera and gives presenters a stop per step.
 */
export function Inside() {
  const [active, setActive] = useState(0)
  const marks = useRef<HTMLOListElement>(null)

  useEffect(() => {
    if (!marks.current) return
    const items = [...marks.current.children]
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setActive(items.indexOf(entry.target))),
      { rootMargin: '-50% 0px -50% 0px' },
    )
    items.forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [])

  return (
    <section className={styles.inside} aria-label="Inside the server">
      <div className={styles.pin}>
        <Lazy3D label={`Illustration of the open server. ${STEPS[active].title}.`} className={styles.stage}>
          <ServerScene view={STEPS[active].view} />
        </Lazy3D>
        {/* A picture of the text below, which is what screen readers get. */}
        <div className={styles.captions} aria-hidden="true">
          {STEPS.map(({ title, text, does }, i) => (
            <div key={title} data-active={i === active || undefined}>
              <p className={styles.title}>{title}</p>
              <p>{text}</p>
              {does.length > 0 && <ul>{does.map((item) => <li key={item}>{item}</li>)}</ul>}
            </div>
          ))}
        </div>
      </div>
      <ol ref={marks} className={styles.marks}>
        {STEPS.map(({ title, text, does }) => (
          <li key={title} data-chapter={title}>
            <h2>{title}</h2>
            <p>{text}</p>
            {does.length > 0 && <ul>{does.map((item) => <li key={item}>{item}</li>)}</ul>}
          </li>
        ))}
      </ol>
    </section>
  )
}
