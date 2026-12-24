/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { ROUTES, type Route } from '../../hooks/useRoute'
import { setTheme, useTheme } from '../../hooks/useTheme'
import styles from './Header.module.css'

const brand = (file: string) => `${import.meta.env.BASE_URL}brand/${file}`

export function Header({ route }: { route: Route }) {
  return (
    <header className={styles.header}>
      <div className={styles.row}>
        <div className={styles.partners}>
          <img src={brand('dell-logo.png')} alt="Dell Technologies" width={1015} height={131} className={styles.dell} />
          <span className={styles.divider} aria-hidden="true" />
          <img src={brand('intel-logo.svg')} alt="Intel" width={395} height={156} className={styles.intel} />
        </div>
        <nav className={styles.tabs} aria-label="Pages">
          {(Object.keys(ROUTES) as Route[]).map((key) => (
            <a key={key} href={ROUTES[key].href} aria-current={key === route ? 'page' : undefined}>
              {ROUTES[key].label}
            </a>
          ))}
        </nav>
        <div className={styles.end}>
          <ThemeSwitch />
          <img src={brand('xeon-badge.png')} alt="Intel Xeon" width={272} height={270} className={styles.xeon} />
        </div>
      </div>
    </header>
  )
}

function ThemeSwitch() {
  const dark = useTheme() === 'dell-dark'
  const label = dark ? 'Use the light theme' : 'Use the dark theme'
  return (
    <button type="button" className={styles.theme} aria-label={label} title={label} onClick={() => setTheme(dark ? 'dell-light' : 'dell-dark')}>
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {dark ? (
          <><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.5 1.5M17.2 17.2l1.5 1.5M18.7 5.3l-1.5 1.5M6.8 17.2l-1.5 1.5" /></>
        ) : (
          <path d="M20 14.3A8.3 8.3 0 0 1 9.7 4a8.3 8.3 0 1 0 10.3 10.3Z" />
        )}
      </svg>
    </button>
  )
}
