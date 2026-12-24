/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { useEffect, useState, type CSSProperties } from 'react'
import { CoreMap } from '../../components/core-map/CoreMap'
import { ICONS } from '../../components/core-map/icons'
import { placeOf } from '../../components/core-map/layout'
import { Button } from '../../components/ui/Button'
import { EvidenceTag, Section } from '../../components/ui/ui'
import { NETWORK, SCENARIOS, USE_CASES, type Scenario, type UseCase } from '../../content/deck'
import { useInView } from '../../hooks/useInView'
import { useStillness } from '../../hooks/useMedia'
import { Dissolve } from './Dissolve'
import styles from './IncidentFilm.module.css'

const SHOT_TIME = 4800

interface Shot {
  name: string
  who: string
  says: (s: Scenario, u: UseCase) => string
  /** The tools this shot calls, if any. */
  tools?: (s: Scenario) => string
}

// The story's own steps supply the words, so both pages tell each fault the same way.
const SHOTS: Shot[] = [
  { name: 'It breaks', who: 'Fault injector', says: (_, u) => u.trigger },
  { name: 'Locate', who: 'NOC Analyst', says: (s) => s.steps[1].text, tools: () => 'get_logs_noc, get_container_metrics_noc' },
  { name: 'Look closer', who: 'NOC Analyst', says: () => 'These are the readings that point to the cause.' },
  { name: 'Three checks', who: 'Operations Manager', says: (s) => s.steps[2].text },
  { name: 'One fix', who: '', says: (s) => s.steps[3].text },
  { name: 'Prove and file', who: 'Reporting', says: (s, u) => `${u.verify} ${s.steps[5].text}`, tools: () => 'servicenow_create_ticket (new in the design)' },
]
const AGENTS_VIEW = [3, 4]

export function IncidentFilm() {
  const [id, setId] = useState(SCENARIOS[0].id)
  const [shot, setShot] = useState(0)
  const [take, setTake] = useState(0)
  const [paused, setPaused] = useState(false)
  const [ref, inView] = useInView<HTMLDivElement>('-20% 0px')
  const still = useStillness()
  // The first shot waits for the film to be reached, so its cut is seen.
  const [seen, setSeen] = useState(false)
  if (inView && !seen) setSeen(true)
  const scenario = SCENARIOS.find((s) => s.id === id) ?? SCENARIOS[0]
  const use = USE_CASES[scenario.id]
  const now = SHOTS[shot]
  const last = SHOTS.length - 1
  // It plays through once and stops. Nothing loops.
  const playing = !paused && !still && inView && shot < last

  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => setShot(shot + 1), SHOT_TIME)
    return () => clearTimeout(timer)
  }, [playing, shot, take])

  const go = (to: number) => {
    setShot(to)
    setPaused(true)
  }
  const choose = (next: string) => {
    setId(next)
    setShot(0)
    setTake(take + 1)
    setPaused(false)
  }
  const control = () => {
    if (still) return setShot(shot === last ? 0 : shot + 1)
    if (shot === last) return choose(id)
    setPaused(!paused)
  }

  // The camera aims at the middle one of the failing parts, so none of them leaves the frame.
  const target = scenario.fault[Math.floor(scenario.fault.length / 2)]
  const agentsView = AGENTS_VIEW.includes(shot)
  const state = shot === 5 ? 'good' : 'fault'
  const who = shot === 4 ? scenario.steps[3].agent : now.who

  return (
    <Section id="film" title="Four faults, shot by shot" lead="Each fault is shown the way the agents meet it: where it is, what they can read, what they check and the one thing they change." evidence={scenario.evidence}>
      <div className={styles.film}>
        <div className={styles.bar}>
          <div className={styles.faults} role="group" aria-label="Fault">
            {SCENARIOS.map((s) => (
              <button key={s.id} type="button" aria-pressed={s.id === id} onClick={() => choose(s.id)}>{s.title}</button>
            ))}
          </div>
          <Button kind="quiet" onClick={control}>
            {shot === last ? 'Play again' : still ? 'Next shot' : paused ? 'Play' : 'Pause'}
          </Button>
        </div>

        <div ref={ref} className={styles.screen}>
          <div key={`${id}-${take}-${shot}-${seen}`} className={styles.shot} data-shot={seen ? shot : undefined}>
            {agentsView ? (
              <Agents scenario={scenario} fixing={shot === 4} />
            ) : (
              <div className={styles.stage} style={placeOf(target)}>
                <div className={styles.camera} data-push={shot === 2 || undefined} data-wide={scenario.fault.length > 1 || undefined}>
                  <CoreMap fault={scenario.fault} state={state} focus={shot === 1 || shot === 2 ? scenario.fault : undefined} label={`Map of one 5G site. ${scenario.title}.`}>
                    {shot === 1 && scenario.fault.map((node) => (
                      <span key={node} className={styles.aim} style={placeOf(node)} aria-hidden="true">
                        <i /><i /><b />
                      </span>
                    ))}
                  </CoreMap>
                </div>
                {shot === 2 && (
                  <div className={styles.crop}>
                    <h3>{use.subject}</h3>
                    <ul>{use.signals.map((signal) => <li key={signal}>{signal}</li>)}</ul>
                  </div>
                )}
                {shot === 5 && (
                  <div className={styles.report}>
                    <strong>Report and ticket filed</strong>
                    <span>Saved to the knowledge base for next time</span>
                  </div>
                )}
              </div>
            )}
          </div>
          {/* No run has made a repair yet, so the fix and its proof say so inside the frame. */}
          {shot > 3 && <span className={styles.design}><EvidenceTag is="design" /></span>}
          {(shot === 3 || shot === 5) && <Dissolve key={`${id}-${take}-${shot}-blocks`} />}
        </div>

        <ol className={styles.reel}>
          {SHOTS.map(({ name }, i) => (
            <li key={name}>
              <button type="button" aria-label={name} aria-current={i === shot ? 'step' : undefined} data-done={i < shot || undefined} onClick={() => go(i)}>
                <span className={styles.meter}>
                  {i === shot && <span key={`${id}-${take}-${shot}`} data-playing={playing || undefined} style={{ animationDuration: `${SHOT_TIME}ms` }} />}
                </span>
                <span className={styles.shotName}>{name}</span>
              </button>
            </li>
          ))}
        </ol>

        <div className={styles.caption} aria-live={playing ? 'off' : 'polite'}>
          <p className={styles.who}>{who}</p>
          <p className={styles.says}>{now.says(scenario, use)}</p>
          {now.tools && <p className={styles.tools}>Tools: <code>{now.tools(scenario)}</code></p>}
        </div>
        <div className={styles.status}>
          <EvidenceTag is={scenario.evidence} />
          <p>{scenario.status}</p>
        </div>
      </div>
    </Section>
  )
}

/** The agents' side of the same fault: reads fan out along curves, one change comes back. */
function Agents({ scenario, fixing }: { scenario: Scenario; fixing: boolean }) {
  const [target] = scenario.fault
  const fixer = scenario.steps[3].agent
  const checks = scenario.steps[2].checks ?? []
  return (
    <div className={styles.agents} data-fixing={fixing || undefined}>
      <div className={styles.subject}>
        <span className={styles.icon}>{ICONS[target]}</span>
        <strong>{scenario.fault.length > 1 ? USE_CASES[scenario.id].subject : NETWORK[target].name}</strong>
        <span>{fixing ? 'Being changed' : 'Being read'}</span>
      </div>
      <svg className={styles.wires} viewBox="0 0 100 300" preserveAspectRatio="none" aria-hidden="true">
        {checks.map(({ agent }, i) => (
          <path key={agent} d={`M0 150C55 150 45 ${50 + i * 100} 100 ${50 + i * 100}`} data-used={!fixing || agent === fixer || undefined} />
        ))}
      </svg>
      <ul>
        {checks.map(({ agent, finds }, i) => (
          <li key={agent} data-used={!fixing || agent === fixer || undefined} style={{ '--turn': i } as CSSProperties}>
            <strong>{agent}</strong>
            <span>{fixing && agent === fixer ? 'Makes the one change' : finds}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
