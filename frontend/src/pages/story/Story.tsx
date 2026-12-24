/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { lazy, useState } from 'react'
import { Chapters } from '../../components/chapters/Chapters'
import { Lazy3D } from '../../components/ui/Lazy3D'
import { EvidenceTag, Section } from '../../components/ui/ui'
import { SCENARIOS, TODAY } from '../../content/deck'
import { ROUTES } from '../../hooks/useRoute'
import { Inside } from './Inside'
import { ManySites } from './ManySites'
import { Replay } from './Replay'
import styles from './Story.module.css'

const ServerScene = lazy(() => import('../../three/r9810/ServerScene'))

const watch = () => document.getElementById('repair')?.scrollIntoView({ behavior: 'smooth' })

export function Story() {
  const [fault, setFault] = useState(SCENARIOS[0].id)
  return (
    <main>
      <section className={styles.hero} data-chapter="Start">
        <div className={styles.heroText}>
          <h1>The 5G core that repairs itself</h1>
          <p>One Dell PowerEdge R9810 runs the mobile network, watches it, and fixes what breaks. Intel Xeon 7 carries the network. Intel Crescent Island does the reasoning.</p>
          <div className={styles.actions}>
            <button type="button" onClick={watch}>Watch a repair</button>
            <a href={ROUTES.how.href}>See how it works</a>
          </div>
        </div>
        <Lazy3D label="Illustration of the Dell PowerEdge R9810 server. Drag to turn it." className={styles.heroStage}>
          <ServerScene view="front" />
        </Lazy3D>
      </section>

      <Section id="problem" title="When a mobile core breaks, people drop off the network" lead="The core is the software behind every tower. It signs phones in and routes their data. These are four ways it goes wrong.">
        <ul className={styles.faults}>
          {SCENARIOS.map(({ id, title, people, cause }) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => {
                  setFault(id)
                  watch()
                }}
              >
                <span className={styles.faultTitle}>{title}</span>
                <span className={styles.faultText}>{people} {cause}</span>
                <span className={styles.faultGo}>Watch the repair</span>
              </button>
            </li>
          ))}
        </ul>
      </Section>

      <Inside />
      <Replay picked={fault} onPick={setFault} />
      <ManySites />

      <Section id="today" title="What we measured, and what comes next" lead="Our first run used one site with three phones. It barely touched the server, which is why the design puts many sites on it at once.">
        <EvidenceTag is="measured" />
        <table className={styles.today}>
          <thead>
            <tr><th scope="col">Measured with one site</th><th scope="col">What the design does with that room</th></tr>
          </thead>
          <tbody>
            {TODAY.map(({ value, label, next }) => (
              <tr key={label}>
                <td><strong>{value}</strong> {label}</td>
                <td>{next}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <a className={styles.next} href={ROUTES.how.href}>See how it works</a>
      </Section>
      <Chapters />
    </main>
  )
}
