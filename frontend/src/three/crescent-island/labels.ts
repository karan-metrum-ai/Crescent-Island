/* Copyright (c) 2026 Metrum AI. All rights reserved. */
/** The names on the opened card, in the order their numbers run. Card facts are Intel's. */
export const CARD_PARTS = {
  delivery: { n: 1, name: 'Power delivery' },
  chip: { n: 2, name: 'Xe3P GPU chip', detail: '32 cores' },
  memory: { n: 3, name: 'Memory', detail: '160 GB LPDDR5X' },
  power: { n: 4, name: 'Power connector', detail: '350 W card' },
  pcie: { n: 5, name: 'PCIe connector', detail: 'Gen5 x16' },
  heatsink: { n: 6, name: 'Heatsink', detail: 'Air cooled' },
  cover: { n: 7, name: 'Cover' },
} as const

export type CardPart = keyof typeof CARD_PARTS
