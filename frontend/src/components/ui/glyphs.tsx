/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import type { ReactNode } from 'react'
import { glyph } from './glyph'

/** Icons for the faults, agents and server layers, keyed by the id or name used in the deck content. */
export const GLYPHS: Record<string, ReactNode> = {
  // Faults
  'sign-in': glyph(<><rect x="4" y="2.500" width="10" height="19" rx="2.200" /><path d="M7.800 18.500h2.400M16.500 6.500l5 5M21.500 6.500l-5 5" /></>),
  router: glyph(<><path d="M3.500 18a9.500 9.500 0 1 1 17 0" /><path d="M12 15 7.500 11" /><circle cx="12" cy="15" r="1.500" /><path d="M7 20.500h10" /></>),
  storm: glyph(<><circle cx="12" cy="12" r="2.500" /><path d="M12 2.500v5M9.800 5.500 12 7.700l2.200-2.200M12 21.500v-5M9.800 18.500 12 16.300l2.200 2.200M2.500 12h5M5.500 9.800 7.700 12l-2.200 2.200M21.500 12h-5M18.500 9.800 16.300 12l2.200 2.200" /></>),
  slice: glyph(<><path d="M12 3 21 7.500 12 12 3 7.500zM3 16.500 12 21l9-4.500" /><path d="M3 12l4.500 2.200M16.500 14.200 21 12" strokeDasharray="1 3" /></>),
  // Agents
  'NOC Analyst': glyph(<><rect x="2.500" y="4" width="19" height="13" rx="2" /><path d="M6 11h2.500l2-4 3 7 2-3H18M9 20.500h6M12 17v3.500" /></>),
  'Operations Manager': glyph(<><circle cx="12" cy="5" r="2.500" /><circle cx="5" cy="19" r="2.500" /><circle cx="19" cy="19" r="2.500" /><path d="M12 7.500V12M5 16.500V12h14v4.500" /></>),
  'Packet Core': glyph(<><rect x="3" y="3.500" width="18" height="7" rx="1.800" /><rect x="3" y="13.500" width="18" height="7" rx="1.800" /><path d="M7 7h.010M7 17h.010M12 7h5M12 17h5" /></>),
  'Capacity Planning': glyph(<><path d="M3.500 3.500v17h17M8 17v-4M12.500 17V9M17 17V6" /></>),
  Knowledge: glyph(<><path d="M12 6c-2-1.700-5-2-8.500-1.500v14c3.500-.500 6.500-.200 8.500 1.500 2-1.700 5-2 8.500-1.500v-14C17 4 14 4.300 12 6zM12 6v14" /></>),
  Reporting: glyph(<><path d="M6 2.500h8.500L19 7v13a1.500 1.500 0 0 1-1.500 1.500H6A1.500 1.500 0 0 1 4.500 20V4A1.500 1.500 0 0 1 6 2.500zM14 2.500V7.500h5M8 12h8M8 16h5" /></>),
  // Layers
  Dashboard: glyph(<><rect x="3" y="3" width="8" height="10" rx="1.500" /><rect x="13" y="3" width="8" height="6" rx="1.500" /><rect x="13" y="11" width="8" height="10" rx="1.500" /><rect x="3" y="15" width="8" height="6" rx="1.500" /></>),
  'Operations API': glyph(<><path d="M8 4C5 4 6.500 11 3 12c3.500 1 2 8 5 8M16 4c3 0 1.500 7 5 8-3.500 1-2 8-5 8M9.500 12h.010M12 12h.010M14.500 12h.010" /></>),
  Agents: glyph(<><rect x="4" y="8" width="16" height="12" rx="3" /><path d="M12 8V4M9 13.500h.010M15 13.500h.010M9.500 17h5" /><circle cx="12" cy="3.500" r="1" /></>),
  Network: glyph(<><circle cx="12" cy="12" r="2.500" /><circle cx="5" cy="5" r="2" /><circle cx="19" cy="5" r="2" /><circle cx="5" cy="19" r="2" /><circle cx="19" cy="19" r="2" /><path d="m6.500 6.500 3.700 3.700M17.500 6.500l-3.700 3.700M6.500 17.500l3.700-3.700M17.500 17.500l-3.700-3.700" /></>),
  Signals: glyph(<path d="M2.500 12h3.500l2.500-7 4 15 3-11 2 3h4" />),
  Reasoning: glyph(<><rect x="6" y="6" width="12" height="12" rx="2" /><path d="M9 6V2.500M15 6V2.500M9 21.500V18M15 21.500V18M6 9H2.500M6 15H2.500M21.500 9H18M21.500 15H18" /><path d="m12 9 1 2 2 1-2 1-1 2-1-2-2-1 2-1z" /></>),
}
