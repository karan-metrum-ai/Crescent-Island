/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import type { ReactNode } from 'react'
import type { NodeId } from '../../content/deck'
import { glyph } from '../ui/glyph'

/** One drawing per network function, each showing what the part does. Original line art. */
export const ICONS: Record<NodeId, ReactNode> = {
  // Two handsets, one sending.
  phones: glyph(<><rect x="3" y="7" width="8.5" height="14.5" rx="2" /><path d="M6.2 18.8h2.1M9 4.5V4a1.5 1.5 0 0 1 1.500-1.500h5A1.500 1.500 0 0 1 17 4v11a1.500 1.500 0 0 1-1.500 1.500h-1M19.500 6.500a4 4 0 0 1 0 5M21.800 4.800a7.200 7.200 0 0 1 0 8.400" /></>),
  // A braced lattice mast with waves either side.
  tower: glyph(<><path d="M8 22 12 8.5 16 22M9.200 18h5.600M10.400 14h3.200M9.200 18l4.400-4M14.800 18l-4.400-4" /><circle cx="12" cy="6.500" r="1.400" /><path d="M8.600 9.600a4.400 4.400 0 0 1 0-6.200M15.400 9.600a4.400 4.400 0 0 0 0-6.200M5.800 12a8 8 0 0 1 0-11M18.200 12a8 8 0 0 0 0-11" /></>),
  // The front door: a way in, with an arrow coming through.
  amf: glyph(<><path d="M11 3h7a1.500 1.500 0 0 1 1.500 1.500v15A1.500 1.500 0 0 1 18 21h-7" /><path d="M3 12h11M10.500 8 14.500 12l-4 4" /></>),
  // A shield holding a key.
  ausf: glyph(<><path d="M12 2.500 20 5.500v6c0 5-3.300 8.400-8 10-4.700-1.600-8-5-8-10v-6z" /><circle cx="10" cy="10.500" r="2.300" /><path d="m11.700 12.200 4 4M14 14.500l1.500-1.500" /></>),
  // Stored records with a person on them.
  udm: glyph(<><ellipse cx="10" cy="5" rx="7" ry="2.500" /><path d="M3 5v12c0 1.400 2.700 2.500 6.500 2.500M3 11c0 1.400 3 2.500 7 2.500M17 5v5" /><circle cx="17" cy="15" r="2.200" /><path d="M13 21.500a4 4 0 0 1 8 0" /></>),
  // A session: traffic held both ways between two ends.
  smf: glyph(<><circle cx="4.500" cy="12" r="2.300" /><circle cx="19.500" cy="12" r="2.300" /><path d="M6 8.500a8 8 0 0 1 12 0M18 4.800v3.700h-3.700M18 15.500a8 8 0 0 1-12 0M6 19.200v-3.700h3.700" /></>),
  // A router: paths crossing on a box.
  upf: glyph(<><rect x="2.500" y="13" width="19" height="8" rx="2" /><path d="M6 17h.010M9.500 17h.010M14 17h4M12 13V9M12 9 6.500 3.500M12 9l5.500-5.500M6.500 7V3.500H10M14 3.500h3.500V7" /></>),
  internet: glyph(<><circle cx="12" cy="12" r="9.500" /><ellipse cx="12" cy="12" rx="4.200" ry="9.500" /><path d="M3 9h18M3 15h18" /></>),
}
