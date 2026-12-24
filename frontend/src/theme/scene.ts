/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { useMemo } from 'react'
import { useTheme } from '../hooks/useTheme'

/** One token from the active theme, for code that cannot use CSS, such as three.js. */
export const readToken = (name: `--${string}`) => getComputedStyle(document.documentElement).getPropertyValue(name).trim()

/** The theme's `--scene-*` tokens. Updates when the theme changes. */
export function useSceneTheme() {
  const theme = useTheme()
  return useMemo(
    () => ({
      theme,
      accent: readToken('--scene-accent'),
      rim: readToken('--scene-rim'),
      rimStrength: Number(readToken('--scene-rim-strength')),
      roomLight: Number(readToken('--scene-room-light')),
      shadow: Number(readToken('--scene-shadow')),
    }),
    [theme],
  )
}
