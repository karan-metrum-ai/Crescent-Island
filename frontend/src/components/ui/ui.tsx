/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import type { ReactNode } from 'react'
import { EVIDENCE, HARDWARE, type Chip, type Evidence } from '../../content/deck'
import styles from './ui.module.css'

/** Says how far a claim can be trusted: measured, partly tested or still a design. */
export function EvidenceTag({ is }: { is: Evidence }) {
  return <span className={styles.evidence} data-is={is}>{EVIDENCE[is]}</span>
}

export function ChipTag({ chip }: { chip: Chip }) {
  return <span className={styles.chip} data-chip={chip}>{HARDWARE[chip].short}</span>
}

export function Section({ id, title, lead, evidence, children, tint = false, side = false }: { id: string; title: string; lead?: ReactNode; evidence?: Evidence; children: ReactNode; tint?: boolean; side?: boolean }) {
  return (
    <section id={id} data-chapter={title} data-tint={tint || undefined} data-side={side || undefined} className={styles.section} aria-labelledby={`${id}-title`}>
      <div className={styles.inner}>
        <div className={styles.head}>
          <h2 id={`${id}-title`}>{title}</h2>
          <div className={styles.aside}>
            {lead && <p>{lead}</p>}
            {evidence && <EvidenceTag is={evidence} />}
          </div>
        </div>
        <div className={styles.body}>{children}</div>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer className={styles.footer}>
      <p>
        Results marked as measured are from one site on 21 December 2026, running Qwen4-35B-A3B-FP8 on vLLM XPU with a 60% GPU-memory cap. Everything else describes the target design.
        The server drawings are illustrations based on Dell’s closest published PowerEdge models, with the air shroud left off so the processor shows.
      </p>
      <p>© 2026 Metrum AI. All rights reserved. Dell, Dell Technologies and PowerEdge are trademarks of Dell Inc. or its subsidiaries. Intel, the Intel logo and Xeon are trademarks of Intel Corporation or its subsidiaries.</p>
    </footer>
  )
}
