/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import type { ReactNode } from 'react'
import type { NodeId } from '../../content/deck'

const icon = (children: ReactNode) => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
)

export const ICONS: Record<NodeId, ReactNode> = {
  phones: icon(<><rect x="7" y="2.5" width="10" height="19" rx="2.2" /><path d="M10.8 18.6h2.4" /></>),
  tower: icon(<><path d="M12 9v0M8 21.5 12 9l4 12.5M9.4 17h5.2M10.7 13h2.6" /><path d="M8.6 11a4.6 4.6 0 0 1 0-6.4M15.4 11a4.6 4.6 0 0 0 0-6.4M5.8 13.4a8.4 8.4 0 0 1 0-11.2M18.2 13.4a8.4 8.4 0 0 0 0-11.2" /></>),
  amf: icon(<><path d="M5.5 21.5v-17a1.5 1.5 0 0 1 1.5-1.5h10a1.5 1.5 0 0 1 1.5 1.5v17M3 21.5h18" /><path d="M15 12.2v1.2" /></>),
  ausf: icon(<><path d="M12 2.8 19.5 5.6v6c0 4.6-3 8-7.5 9.6-4.5-1.6-7.5-5-7.5-9.6v-6z" /><path d="m8.8 12 2.3 2.3 4.2-4.6" /></>),
  udm: icon(<><ellipse cx="12" cy="5.5" rx="7.5" ry="3" /><path d="M4.5 5.5v13c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-13M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3" /></>),
  smf: icon(<><circle cx="6" cy="12" r="2.8" /><circle cx="18" cy="6" r="2.8" /><circle cx="18" cy="18" r="2.8" /><path d="m8.5 10.8 7-3.5M8.5 13.2l7 3.5" /></>),
  upf: icon(<><rect x="2.5" y="8" width="19" height="8.5" rx="2" /><path d="M6 12.2h.01M9.2 12.2h.01M14 12.2h4M6 19.5v-3M18 19.5v-3M12 8V4M9.8 6 12 3.8 14.2 6" /></>),
  internet: icon(<><circle cx="12" cy="12" r="9.2" /><path d="M2.8 12h18.4M12 2.8c2.6 2.6 3.8 5.7 3.8 9.2s-1.2 6.600-3.800 9.200c-2.600-2.600-3.800-5.700-3.800-9.200s1.200-6.600 3.800-9.200Z" /></>),
}
