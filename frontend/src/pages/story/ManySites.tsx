/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { EvidenceTag, Section } from '../../components/ui/ui'
import { HIDDEN_SLIDES } from '../../content/deck'
import { SitesFigure } from './SitesFigure'
import styles from './ManySites.module.css'

const [alone] = HIDDEN_SLIDES.throughput
const together = HIDDEN_SLIDES.throughput[HIDDEN_SLIDES.throughput.length - 1]

export function ManySites() {
  return (
    <Section id="sites" tint title="Many sites, one card doing the thinking" lead="Each site has its own core and its own analyst. When several break together, Crescent Island can take their questions as one batch, so no site waits in line.">
      <SitesFigure />
      <div className={styles.proof}>
        <p><strong>{Math.round(together.rate)} tokens a second</strong> with {together.requests} requests at once, against {Math.round(alone.rate)} with one. The card’s memory cache stayed under 5% full.</p>
        <div>
          <EvidenceTag is="measured" />
          <EvidenceTag is="design" />
          <p>The batch was measured. Running many live sites side by side is the design.</p>
        </div>
      </div>
    </Section>
  )
}
