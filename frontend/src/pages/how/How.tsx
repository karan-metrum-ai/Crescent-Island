/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { lazy, useState } from 'react'
import { useSeen } from '../../hooks/useInView'
import { Chapters } from '../../components/chapters/Chapters'
import { CoreMap } from '../../components/core-map/CoreMap'
import { Button } from '../../components/ui/Button'
import { GLYPHS } from '../../components/ui/glyphs'
import { Lazy3D } from '../../components/ui/Lazy3D'
import { ChipTag, EvidenceTag, Section } from '../../components/ui/ui'
import { CARD_PARTS } from '../../three/crescent-island/labels'
import { AGENTS, HIDDEN_SLIDES, LAYERS, LOOP, NETWORK, type NodeId, SUT } from '../../content/deck'
import { DataFlow } from './DataFlow'
import { IncidentFilm } from './IncidentFilm'
import styles from './How.module.css'

const CrescentIslandScene = lazy(() => import('../../three/crescent-island/CrescentIslandScene'))

export function How() {
  return (
    <main>
      <section className={styles.intro} data-chapter="The loop">
        <div>
          <h1>How one server heals a 5G core</h1>
          <div className={styles.lead}>
            <p>A fault goes in. Signals come out. Agents work out the cause and send one fix back.</p>
            <EvidenceTag is="partly" />
          </div>
        </div>
        <div className={styles.cycle}>
          {/* The ring and its arrowheads, running clockwise: the last step feeds the first. */}
          <svg className={styles.ring} viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="50" r="34" />
            {[45, 135, 225, 315].map((turn) => (
              <path key={turn} d="M48.5 14 51.5 16 48.5 18" transform={`rotate(${turn} 50 50)`} />
            ))}
          </svg>
        <ol className={styles.loop}>
          {LOOP.map(({ title, text }) => (
            <li key={title}>
              <h2>{title}</h2>
              <p>{text}</p>
            </li>
          ))}
        </ol>
        </div>
      </section>
      <Network />
      <DataFlow />
      <IncidentFilm />
      <Reasoning />
      <Agents />
      <Layers />
      <CoreBudget />
      <System />
      <Section id="beyond" side title="The same loop fits other networks" lead="Collect, detect, diagnose, act, record and learn. Only the tools change from one domain or vendor to the next.">
        <ul className={styles.beyond}>
          <li><h3>Safe to act</h3>Tools that change things are limited by role, and only run when the Operations Manager assigns them.</li>
          <li><h3>Fits your process</h3>Each incident ends in a ticket, so existing IT service tools keep working.</li>
          <li><h3>Built on standards</h3>3GPP for the network, TM Forum for operations and MCP for the tools.</li>
        </ul>
      </Section>
      <Chapters />
    </main>
  )
}

function Network() {
  const [selected, setSelected] = useState<NodeId>('amf')
  const part = NETWORK[selected]
  return (
    <Section id="network" title="A 5G core is a set of familiar services" lead="Open5GS runs each one in its own container, and every site gets a full copy. Select a part to see what it does.">
      <div className={styles.network}>
        <CoreMap selected={selected} onSelect={setSelected} label="Parts of one 5G site" />
      <div className={styles.part} aria-live="polite">
        <h3>{part.name} <span>{part.telecom}</span></h3>
        <p className={styles.like}>{part.like}</p>
        <p>{part.does}</p>
      </div>
      </div>
    </Section>
  )
}

function Reasoning() {
  const [open, setOpen] = useState(false)
  const { throughput } = HIDDEN_SLIDES
  const peak = throughput[throughput.length - 1].rate
  return (
    <Section id="reasoning" tint title="One card answers every agent" lead="Crescent Island is Intel’s GPU D270. It holds the whole language model and serves requests together, so more questions at once means more work done.">
      <div className={styles.card}>
        <Lazy3D label="3D model of the Intel GPU D270 card. Drag to turn it." className={styles.cardStage}>
          <CrescentIslandScene open={open} />
        </Lazy3D>
        {open && (
          <ol className={styles.parts}>
            {Object.values(CARD_PARTS).map(({ n, name }) => <li key={n}><b>{n}</b> {name}</li>)}
          </ol>
        )}
        <div>
          <dl className={styles.facts}>
            <div><dt>LPDDR5X memory</dt><dd>160 GB</dd></div>
            <div><dt>Xe3P cores</dt><dd>32</dd></div>
            <div><dt>air-cooled PCIe card</dt><dd>350 W</dd></div>
          </dl>
          <Button kind="quiet" onClick={() => setOpen(!open)}>{open ? 'Close the card' : 'Look inside'}</Button>
          <p className={styles.note}>Card facts from Intel. The internal layout shown is illustrative.</p>
        </div>
      </div>
      <figure className={styles.chart}>
        <figcaption>
          <h3>Tokens per second, by requests served at once</h3>
          <EvidenceTag is="measured" />
        </figcaption>
        <ul>
          {throughput.map(({ requests, rate }) => (
            <li key={requests} title={`${requests} at once: ${rate} tokens a second in total, ${(rate / requests).toFixed(1)} each`}>
              <span>{requests === 1 ? '1 request' : `${requests} requests`}</span>
              <span className={styles.track}><span style={{ width: `${(rate / peak) * 100}%` }} /></span>
              <strong>{rate}</strong>
            </li>
          ))}
        </ul>
      </figure>
    </Section>
  )
}

function Agents() {
  const [active, setActive] = useState(0)
  const agent = AGENTS[active]
  return (
    <Section id="agents" title="Six agents, each with its own tools" lead="An agent sees only the tools it was given. The ones that change the network run only when the Operations Manager assigns the job." evidence="partly">
      <div className={styles.agents}>
        <ul>
          {AGENTS.map(({ name, role }, i) => (
            <li key={name}>
              <button type="button" aria-pressed={i === active} onClick={() => setActive(i)}>
                <strong>{GLYPHS[name]}{name}</strong>
                <span>{role}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className={styles.toolbox} aria-live="polite">
          <h3 className={styles.toolTitle}>{GLYPHS[agent.name]}{agent.name}</h3>
          <p>Hands back: {agent.gives.charAt(0).toLowerCase() + agent.gives.slice(1)}.</p>
          <ul>
            {agent.tools.map(({ id, fixes, planned }) => (
              <li key={id}><code>{id}</code>{(fixes || planned) && <span>{!fixes ? 'New in the design' : planned ? 'Changes the network, not built yet' : 'Changes the network'}</span>}</li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  )
}

function Layers() {
  return (
    <Section id="layers" tint side title="Everything on one PowerEdge R9810" lead="Seven layers share the server. Only the language model runs on the GPU. The rest stays on the processor.">
      <ol className={styles.layers}>
        {LAYERS.map(({ name, parts, chip }) => (
          <li key={name} data-chip={chip}>
            <strong>{GLYPHS[name]}{name}</strong>
            <span>{parts}</span>
            <ChipTag chip={chip} />
          </li>
        ))}
      </ol>
      <p className={styles.base}>Ubuntu 24.04, Linux 7.0, Docker Compose. 1,007 GiB of usable DDR5-8000 memory.</p>
    </Section>
  )
}

function System() {
  return (
    <Section id="system" tint side title="The system under test" lead="The server as it is configured today. It is pre-production hardware, so these details can change before launch.">
      <dl className={styles.system}>
        {SUT.map(({ part, chip, detail }) => (
          <div key={part}>
            <dt>{part}{chip && <ChipTag chip={chip} />}</dt>
            <dd>{detail.map((line) => <span key={line}>{line}</span>)}</dd>
          </div>
        ))}
      </dl>
    </Section>
  )
}

/** One square per core, so the squares add up to the processor. They fill in as a mosaic. */
function CoreBudget() {
  const [ref, seen] = useSeen<HTMLUListElement>('-15% 0px')
  return (
    <Section id="cores" side title="Where 192 cores go" lead="Each square is one Xeon 7 core. This is the starting split, set by one configuration value. It will be tuned once the cost of a site is measured." evidence="design">
      <ul ref={ref} className={styles.cores} data-live={seen || undefined}>
        {HIDDEN_SLIDES.coreBudget.map(({ cores, use }, row) => (
          <li key={use}>
            <strong>{cores}</strong>
            <span>{use}</span>
            <span className={styles.squares} aria-hidden="true">
              {Array.from({ length: cores }, (_, i) => (
                // A scattered order within the row, one row after another.
                <i key={i} style={{ animationDelay: `${row * 140 + ((i * 37) % cores) * 9}ms` }} />
              ))}
            </span>
          </li>
        ))}
      </ul>
    </Section>
  )
}
