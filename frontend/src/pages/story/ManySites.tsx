/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { EvidenceTag, Section } from '../../components/ui/ui'
import { SitesFigure } from './SitesFigure'
import styles from './ManySites.module.css'

export function ManySites() {
  return (
    <Section id="sites" tint title="Many sites, one card doing the thinking" lead="Each site has its own core and its own analyst. When several break together, their questions reach Crescent Island as one batch, so no site waits in line.">
      <SitesFigure />
      <div className={styles.proof}>
        <p><strong>142 tokens a second</strong> with 16 requests at once, against 14 with one. The card’s memory cache stayed under 5% full.</p>
        <div>
          <EvidenceTag is="measured" />
          <EvidenceTag is="design" />
          <p>The batch was measured. Running many live sites side by side is the design.</p>
        </div>
      </div>
    </Section>
  )
}
