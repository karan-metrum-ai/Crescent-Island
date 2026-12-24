/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { useState, type CSSProperties } from 'react'
import { Section } from '../../components/ui/ui'
import { FLOW, type FlowId } from '../../content/deck'
import { useSeen } from '../../hooks/useInView'
import { useMedia } from '../../hooks/useMedia'
import styles from './DataFlow.module.css'

type Spot = readonly [number, number]
interface Layout {
  size: Spot
  at: Record<FlowId, Spot>
}
const WIDE: Layout = {
  size: [1200, 520],
  at: {
    phones: [95, 110], fault: [95, 370], core: [320, 240], logs: [545, 90], metrics: [545, 240], state: [545, 390],
    model: [830, 70], agents: [830, 240], knowledge: [1090, 390], dashboard: [1090, 130],
  },
}
const TALL: Layout = {
  size: [360, 800],
  at: {
    phones: [92, 50], fault: [268, 50], core: [180, 200], logs: [62, 360], metrics: [180, 360], state: [298, 360],
    agents: [110, 540], model: [288, 540], knowledge: [92, 720], dashboard: [268, 720],
  },
}
type Kind = 'data' | 'model' | 'context' | 'fix'
const LINKS: [FlowId, FlowId, Kind][] = [
  ['phones', 'core', 'data'], ['fault', 'core', 'fix'], ['core', 'logs', 'data'], ['core', 'metrics', 'data'], ['core', 'state', 'data'],
  ['logs', 'agents', 'data'], ['metrics', 'agents', 'data'], ['state', 'agents', 'data'],
  ['agents', 'model', 'model'], ['knowledge', 'agents', 'context'], ['agents', 'dashboard', 'data'],
]

/** An S-curve that leaves and arrives level (wide) or upright (tall). Level pairs are straight. */
function curve([x1, y1]: Spot, [x2, y2]: Spot, tall: boolean) {
  if (tall) return x1 === x2 || y1 === y2 ? `M${x1} ${y1}L${x2} ${y2}` : `M${x1} ${y1}C${x1} ${(y1 + y2) / 2} ${x2} ${(y1 + y2) / 2} ${x2} ${y2}`
  return y1 === y2 || x1 === x2 ? `M${x1} ${y1}L${x2} ${y2}` : `M${x1} ${y1}C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}`
}

export function DataFlow() {
  const [selected, setSelected] = useState<FlowId>('logs')
  const [ref, seen] = useSeen<HTMLDivElement>('-20% 0px')
  const tall = useMedia('(max-width: 860px)')
  const layout = tall ? TALL : WIDE
  const part = FLOW[selected]
  const [ax, ay] = layout.at.agents
  const [cx, cy] = layout.at.core
  // The fix takes the long way home, under the stores (wide) or beside them (tall).
  const back = tall
    ? `M${ax} ${ay}C${ax - 130} ${ay - 60} ${cx - 210} ${cy + 20} ${cx - 50} ${cy}`
    : `M${ax} ${ay}C${ax - 40} 560 ${cx + 20} 560 ${cx} ${cy}`
  return (
    <Section id="data" tint title="What gets collected, and where it goes" lead="The agents never guess at the network. They read three stores of signals from each site. Select a box to see what it holds." evidence="design">
      <div className={styles.flow}>
        <div ref={ref} className={styles.map} data-live={seen || undefined} role="group" aria-label="Data flow from the simulator to the agents and back" style={{ aspectRatio: `${layout.size[0]} / ${layout.size[1]}` }}>
          <svg viewBox={`0 0 ${layout.size[0]} ${layout.size[1]}`} aria-hidden="true">
            {LINKS.map(([from, to, kind]) => {
              const d = curve(layout.at[from], layout.at[to], tall)
              return (
                <g key={from + to} data-kind={kind} data-on={from === selected || to === selected || undefined}>
                  <path d={d} className={styles.line} pathLength={1} />
                  <path d={d} className={styles.traffic} />
                </g>
              )
            })}
            <g data-kind="fix" data-on={selected === 'agents' || selected === 'core' || undefined}>
              <path d={back} className={styles.line} pathLength={1} />
              <path d={back} className={styles.traffic} />
            </g>
          </svg>
          {(Object.keys(FLOW) as FlowId[]).map((id) => (
            <button
              key={id}
              type="button"
              className={styles.node}
              data-id={id}
              aria-pressed={id === selected}
              onClick={() => setSelected(id)}
              style={{ '--x': layout.at[id][0] / layout.size[0], '--y': layout.at[id][1] / layout.size[1] } as CSSProperties}
            >
              {FLOW[id].name}
            </button>
          ))}
        </div>
        <ul className={styles.key}>
          <li data-kind="data">Signals</li>
          <li data-kind="model">Prompts and answers</li>
          <li data-kind="context">Context looked up</li>
          <li data-kind="fix">A change to the site</li>
        </ul>
        <div className={styles.detail} aria-live="polite">
          <h3>{part.name}</h3>
          <p className={styles.made}>{part.made}</p>
          <p>{part.data}</p>
          {part.tool && <p>Read with <code>{part.tool}</code>{part.planned && ', a new tool in the design'}</p>}
        </div>
      </div>
    </Section>
  )
}
