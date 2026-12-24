/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { lazy, useState } from 'react'
import { Chapters } from '../../components/chapters/Chapters'
import { goTo } from '../../components/chapters/goTo'
import { ButtonLink } from '../../components/ui/Button'
import { GLYPHS } from '../../components/ui/glyphs'
import { Lazy3D } from '../../components/ui/Lazy3D'
import { Section } from '../../components/ui/ui'
import { SCENARIOS, TODAY } from '../../content/deck'
import { ROUTES } from '../../hooks/useRoute'
import { Inside } from './Inside'
import { ManySites } from './ManySites'
import { Replay } from './Replay'
import styles from './Story.module.css'

const ServerScene = lazy(() => import('../../three/r9810/ServerScene'))

const watch = () => {
  const repair = document.getElementById('repair')
  if (repair) goTo(repair)
}

export function Story() {
  const [fault, setFault] = useState({ id: SCENARIOS[0].id, run: 0 })
  return (
    <main>
      <section className={styles.hero} data-chapter="Start">
        <div className={styles.masthead}>
          <h1>The 5G core that repairs itself</h1>
          <div className={styles.intro}>
            <p>One Dell PowerEdge R9810 is designed to run a mobile network, watch it and fix what breaks. Intel Xeon 7 carries the network. Intel Crescent Island does the reasoning.</p>
            <ButtonLink kind="quiet" href={ROUTES.how.href}>See how it works</ButtonLink>
          </div>
        </div>
        <Lazy3D label="Illustration of the Dell PowerEdge R9810 server. Drag to turn it." className={styles.heroStage}>
          <ServerScene view="front" />
        </Lazy3D>
        <div id="problem" className={styles.board}>
          <h2>Break the network and watch the repair</h2>
          <ul className={styles.faults}>
            {SCENARIOS.map(({ id, title, people, cause }) => (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => {
                    setFault({ id, run: fault.run + 1 })
                    watch()
                  }}
                >
                  <span className={styles.faultIcon}>{GLYPHS[id]}</span>
                  <span className={styles.faultTitle}>{title}</span>
                  <span className={styles.faultText}>{people} {cause}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Inside />
      <Replay picked={fault.id} run={fault.run} onPick={(id) => setFault({ ...fault, id })} />
      <ManySites />

      <Section id="today" side title="What we measured, and what comes next" lead="Our first run used one site with three phones. It barely touched the server, which is why the design puts many sites on it at once." evidence="measured">
        <ul className={styles.today}>
          {TODAY.map(({ value, label, next }) => (
            <li key={label}>
              <strong>{value}</strong>
              <p>{label}</p>
              <p className={styles.next}><span>In the design</span> {next}</p>
            </li>
          ))}
        </ul>
        <ButtonLink href={ROUTES.how.href}>See how it works</ButtonLink>
      </Section>
      <Chapters />
    </main>
  )
}
