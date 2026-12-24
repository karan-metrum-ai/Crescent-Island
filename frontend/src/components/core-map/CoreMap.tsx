/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import type { CSSProperties } from 'react'
import { NETWORK, type NodeId } from '../../content/deck'
import { ICONS } from './icons'
import styles from './CoreMap.module.css'

type Spot = readonly [number, number]
interface Layout {
  size: Spot
  at: Record<NodeId, Spot>
}
const WIDE: Layout = {
  size: [1000, 400],
  at: { phones: [70, 325], tower: [250, 325], amf: [420, 50], ausf: [670, 50], udm: [925, 50], smf: [670, 188], upf: [670, 325], internet: [925, 325] },
}
const TALL: Layout = {
  size: [350, 560],
  at: { phones: [58, 64], tower: [58, 206], amf: [175, 206], ausf: [292, 206], udm: [292, 64], smf: [175, 348], upf: [58, 348], internet: [58, 490] },
}
// Sign-in traffic runs along the top row, user data along the bottom one.
const LINKS: [NodeId, NodeId][] = [
  ['phones', 'tower'], ['tower', 'amf'], ['amf', 'ausf'], ['ausf', 'udm'], ['amf', 'smf'], ['smf', 'upf'], ['tower', 'upf'], ['upf', 'internet'],
]

/** Straight when the two spots line up, otherwise one rounded corner: up or down first, then across. */
function route([x1, y1]: Spot, [x2, y2]: Spot) {
  if (x1 === x2 || y1 === y2) return `M${x1} ${y1}L${x2} ${y2}`
  const r = 22
  const down = Math.sign(y2 - y1)
  const across = Math.sign(x2 - x1)
  return `M${x1} ${y1}V${y2 - down * r}Q${x1} ${y2} ${x1 + across * r} ${y2}H${x2}`
}

export type MapState = 'fault' | 'checking' | 'fixing' | 'good'

function Links({ layout, broken, className }: { layout: Layout; broken: ReadonlySet<NodeId>; className: string }) {
  return (
    <svg className={className} viewBox={`0 0 ${layout.size[0]} ${layout.size[1]}`} aria-hidden="true">
      {LINKS.map(([from, to]) => {
        const d = route(layout.at[from], layout.at[to])
        return (
          <g key={from + to} data-broken={broken.has(from) || broken.has(to) || undefined}>
            <path d={d} className={styles.line} />
            <path d={d} className={styles.traffic} />
          </g>
        )
      })}
    </svg>
  )
}

export function CoreMap({ fault = [], state = 'good', selected, onSelect, label }: {
  fault?: readonly NodeId[]
  state?: MapState
  selected?: NodeId
  onSelect?: (id: NodeId) => void
  /** Describes the picture when it is not interactive. */
  label?: string
}) {
  const broken = new Set(state === 'good' ? [] : fault)
  return (
    <div className={styles.frame} role={onSelect ? 'group' : 'img'} aria-label={label}>
      <div className={styles.map}>
      <Links layout={WIDE} broken={broken} className={styles.wide} />
      <Links layout={TALL} broken={broken} className={styles.tall} />
      {(Object.keys(NETWORK) as NodeId[]).map((id) => {
        const place = {
          '--wx': WIDE.at[id][0] / WIDE.size[0], '--wy': WIDE.at[id][1] / WIDE.size[1],
          '--tx': TALL.at[id][0] / TALL.size[0], '--ty': TALL.at[id][1] / TALL.size[1],
        } as CSSProperties
        const content = (
          <>
            <span className={styles.icon}>{ICONS[id]}</span>
            <span className={styles.name}>{NETWORK[id].name}</span>
          </>
        )
        const mark = fault.includes(id) ? state : undefined
        return onSelect ? (
          <button key={id} type="button" className={styles.node} style={place} data-state={mark} aria-pressed={selected === id} onClick={() => onSelect(id)}>
            {content}
          </button>
        ) : (
          <div key={id} className={styles.node} style={place} data-state={mark}>{content}</div>
        )
      })}
      </div>
    </div>
  )
}
