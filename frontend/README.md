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
| `src/theme/dell.css` | The Dell theme, light and dark. The only file to change for a new look |
| `src/theme/layout.css` | Spacing, type sizes and motion shared by both pages |
| `src/pages/story`, `src/pages/how` | The two tabs |
| `src/components/core-map` | Map of one 5G site, used on both tabs |
| `src/components/chapters` | Chapter dots and keyboard steps (arrow left and right, Page Up and Page Down) |
| `src/three/r9810` | 3D server. An illustration: no public picture of the R9810 was found, so `layout.ts` names the Dell machines it is based on |
| `src/three/SceneCanvas.tsx` | Shared canvas for every 3D model, with the performance rules below |
| `src/three/crescent-island` | 3D Intel GPU D270 card, from Intel document 926893. Dimensions and board layout are approximations |
| `src/components/iso` | Anatomy isometric kit, vendored under its MIT `LICENSE` |

## Theme

`src/theme/dell.css` holds every brand decision in three steps: the Dell palette (`--dds-*`), type, corners and buttons, then what each colour is for, once for light and once for dark. The isometric drawing (`--iso-*`) and the 3D scenes (`--scene-*`) take their colours from the same file.

To change the look, edit that file, or copy it and point the first line of `src/theme/index.css` at the copy. Nothing else has to change.

`pnpm lint` runs `scripts/check-theme.mjs`, which fails when a component writes its own colour, spacing, type size, corner or timing, or uses the raw palette.

The first visit follows the system setting. The button in the header switches between light and dark and remembers the choice.

Colour values are the Dell Design System 2.0 palette as published by Dell in June 2023. They have not been checked against a newer release. The typeface is Inter, because no Dell web typeface was confirmed.

## 3D performance

- Static parts are merged into one mesh per material (`src/three/solids.ts`). Fins and board detail are textures, which stay calm in motion.
- A scene draws only when something changes. The shadow map is redrawn only while the lid moves.
- Shaders compile in the background before the first frame. A material that first appears later, or a new light, brings back a pause: keep them mounted from the start.
- No two surfaces share a plane, and the depth range stays tight around the model. Both prevent flicker.
- Resolution drops one step if frames run slow.

## Evidence

Every result carries a tag: measured, diagnosis tested, or design. Keep the tag in step with the facts when new runs arrive.
