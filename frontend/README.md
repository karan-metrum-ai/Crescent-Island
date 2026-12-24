# Crescent Island: self-healing 5G core on Dell PowerEdge R9810

Copyright (c) 2026 Metrum AI. All rights reserved.

A two-tab site. **Story** (`#/`) shows how a mobile network breaks and gets repaired. **How it works** (`#/how-it-works`) shows what runs on which chip. Built with React 19, Vite, TypeScript, React Three Fiber and CSS modules.

```sh
pnpm install
pnpm dev
pnpm lint
pnpm build
```

| Path | Contents |
|---|---|
| `src/content/deck.ts` | All facts and scenarios, from the deck of 21 December 2026. Data from slides hidden in the deck is grouped in `HIDDEN_SLIDES` |
| `src/styles/tokens.css` | Dell theme: palette, meaning and component tokens |
| `src/pages/story`, `src/pages/how` | The two tabs |
| `src/components/core-map` | Map of one 5G site, used on both tabs |
| `src/components/chapters` | Chapter dots and keyboard steps (arrow left and right, Page Up and Page Down) |
| `src/three/r9810` | 3D server. An illustration: no public picture of the R9810 was found |
| `src/three/crescent-island` | 3D Intel GPU D270 card, from Intel document 926893. Dimensions and board layout are approximations |
| `src/components/iso` | Anatomy isometric kit, vendored under its MIT `LICENSE` |

## Dell theme

Colour values are the Dell Design System 2.0 palette as published by Dell in June 2023. They have not been checked against a newer release. The typeface is Inter, because no Dell web typeface was confirmed. Components use the `--color-*` tokens, so a second theme only needs a new `[data-theme]` block.

## Evidence

Every result carries a tag: measured, diagnosis tested, or design. Keep the tag in step with the facts when new runs arrive.
