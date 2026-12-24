/* Copyright (c) 2026 Metrum AI. All rights reserved. */
// Fails when a component hard-codes a value that belongs to the theme: colours, spacing, type, corners or timing.
import { globSync, readFileSync } from 'node:fs'

const skip = /[\\/](theme|iso|three)[\\/]/
const COLOR = /#[0-9a-f]{3,8}\b|\b(rgb|hsl|oklch)a?\(|\b(white|black|red|blue|green|gray|grey)\b/i
const LENGTH = /(?<![\w-])-?\d*\.?\d+(px|rem|em|ch|vw|vh|svh)\b/
const RULES = [
  [/^(color|background(-color|-image)?|border.*|outline(-color)?|fill|stroke|box-shadow)$/, COLOR, 'use a --color-* token'],
  [/^(padding|margin|gap|row-gap|column-gap)(-.+)?$/, LENGTH, 'use a --space-* or --gap-* token'],
  [/^border-radius$/, /\d+(px|rem|%)/, 'use a --radius-* token'],
  [/^font-size$/, LENGTH, 'use a --text-* token'],
  [/^font-weight$/, /\d/, 'use a --weight-* token'],
  [/^letter-spacing$/, LENGTH, 'use a --tracking-* token'],
  [/^line-height$/, /\d/, 'use a --leading-* token'],
  [/^transition$/, /\d+m?s\b/, 'use a --time-* token'],
]
const problems = []
const files = globSync('src/**/*.{css,ts,tsx}').filter((file) => !skip.test(file))
for (const file of files) {
  const text = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '))
  const report = (index, message) => problems.push(`${file}:${text.slice(0, index).split('\n').length}  ${message}`)
  if (!file.endsWith('.css')) {
    for (const match of text.matchAll(/['"]#[0-9a-f]{3,8}['"]/gi)) report(match.index, `${match[0]}: use a theme token`)
    continue
  }
  for (const match of text.matchAll(/(?<=[{;]\s*)([\w-]+)\s*:\s*([^;{}]+)/g)) {
    const [, name, value] = match
    if (/var\(--dds-/.test(value)) report(match.index, `${name}: ${value.trim()}: use a role token, not the raw palette`)
    for (const [property, banned, advice] of RULES) if (property.test(name) && banned.test(value)) report(match.index, `${name}: ${value.trim()}: ${advice}`)
  }
}
if (problems.length) {
  console.error(problems.join('\n') + `\n\n${problems.length} hard-coded values. Theme tokens live in src/theme.`)
  process.exit(1)
}
console.log(`Theme check: ${files.length} files, no hard-coded values.`)
