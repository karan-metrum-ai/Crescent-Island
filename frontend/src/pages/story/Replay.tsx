/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { useEffect, useState } from 'react'
import { CoreMap } from '../../components/core-map/CoreMap'
import { Button } from '../../components/ui/Button'
import { ChipTag, Section } from '../../components/ui/ui'
import { HARDWARE, SCENARIOS, type Chip } from '../../content/deck'
import { useInView } from '../../hooks/useInView'
import { useStillness } from '../../hooks/useMedia'
import styles from './Replay.module.css'

const STEP_TIME = 4200
const CHIPS = Object.keys(HARDWARE) as Chip[]

/** One fault, from break to report. The map shows the network, the lanes show which chip is working. A new `run` starts over. */
export function Replay({ picked, run, onPick }: { picked: string; run: number; onPick: (id: string) => void }) {
  const [step, setStep] = useState(0)
  const [paused, setPaused] = useState(false)
  const [ref, inView] = useInView<HTMLDivElement>('-15% 0px')
  const still = useStillness()
  const scenario = SCENARIOS.find(({ id }) => id === picked) ?? SCENARIOS[0]
  const now = scenario.steps[step]
  const last = scenario.steps.length - 1
  const playing = !paused && !still && inView && step < last

  // A new fault, or the same one picked again, starts from the break.
  const take = `${scenario.id}-${run}`
  const [shown, setShown] = useState(take)
  if (shown !== take) {
    setShown(take)
    setStep(0)
    setPaused(false)
  }

  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => setStep(step + 1), STEP_TIME)
    return () => clearTimeout(timer)
  }, [playing, step, take])

  const jump = (to: number) => {
    setStep(to)
    setPaused(true)
  }
  const control = () => {
    if (step === last) setStep(0)
    setPaused(step === last ? false : !paused)
  }

  return (
    <Section id="repair" title="Watch one repair, start to finish" lead="Agents find the cause, make one change and check that it worked." evidence={scenario.evidence}>
      <div className={styles.replay}>
        <div className={styles.controls}>
        <div className={styles.faults} role="radiogroup" aria-label="Fault">
          {SCENARIOS.map(({ id, title }) => (
            <label key={id}>
              <input type="radio" name="fault" value={id} checked={id === scenario.id} onChange={() => onPick(id)} />
              {title}
            </label>
          ))}
        </div>
          <Button kind="quiet" onClick={still ? () => setStep(step === last ? 0 : step + 1) : control}>
            {step === last ? 'Play again' : still ? 'Next step' : paused ? 'Play' : 'Pause'}
          </Button>
        </div>

        <div className={styles.scene}>
          <CoreMap fault={scenario.fault} state={now.state} label={`Map of one 5G site. ${scenario.title}. ${now.title}.`} />
          <div ref={ref} className={styles.now} aria-live={playing ? 'off' : 'polite'}>
            <p className={styles.agent}>{now.agent}</p>
            <p className={styles.text}>{now.text}</p>
            {now.checks && (
              <ul className={styles.checks}>
                {now.checks.map(({ agent, finds }) => (
                  <li key={agent}><strong>{agent}</strong>{finds}</li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className={styles.score}>
          <ol className={styles.steps}>
            {scenario.steps.map(({ title }, i) => (
              <li key={title}>
                <button type="button" aria-label={title} aria-current={i === step ? 'step' : undefined} data-done={i < step || undefined} onClick={() => jump(i)}>
                  <span className={styles.bar}>
                    {i === step && <span key={`${take}-${step}`} data-playing={playing || undefined} style={{ animationDuration: `${STEP_TIME}ms` }} />}
                  </span>
                  <span className={styles.stepTitle}>{title}</span>
                </button>
              </li>
            ))}
          </ol>
          <div className={styles.lanes} aria-hidden="true">
            {CHIPS.map((chip) => (
              <div key={chip} className={styles.lane} data-chip={chip}>
                {scenario.steps.map(({ title, chips }, i) => (
                  <span key={title} data-on={chips.includes(chip) || undefined} data-now={i === step || undefined} data-done={i < step || undefined} />
                ))}
              </div>
            ))}
          </div>
          <div className={styles.key}>{CHIPS.map((chip) => <ChipTag key={chip} chip={chip} />)}</div>
        </div>

        <p className={styles.status}>{scenario.status}</p>
      </div>
    </Section>
  )
}
