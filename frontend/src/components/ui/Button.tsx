/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import type { ReactNode } from 'react'
import styles from './Button.module.css'

interface Props {
  children: ReactNode
  /** `solid` for the main action in view, `quiet` for the rest. */
  kind?: 'solid' | 'quiet'
}

export const Button = ({ kind = 'solid', children, onClick }: Props & { onClick: () => void }) => (
  <button type="button" className={styles.button} data-kind={kind} onClick={onClick}>{children}</button>
)

export const ButtonLink = ({ kind = 'solid', children, href }: Props & { href: string }) => (
  <a className={styles.button} data-kind={kind} href={href}>{children}</a>
)
