'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import styles from './Header.module.css'

const links = [
  { href: '/', label: 'Home' },
  { href: '/projects', label: 'Projects' },
]

export default function Header({ adminUrl }) {
  const pathname = usePathname()

  function isCurrent(href) {
    return href === '/' ? pathname === '/' : pathname.startsWith(href)
  }

  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Link href="/" className={styles.brand}>
          <span className={styles.mark} aria-hidden="true">
            TF
          </span>
          TaskFlow
        </Link>
        <nav className={styles.nav} aria-label="Main">
          {links.map(({ href, label }) => (
            <Link key={href} href={href} aria-current={isCurrent(href) ? 'page' : undefined}>
              {label}
            </Link>
          ))}
          <a href={adminUrl} className={styles.login}>
            Log in
          </a>
        </nav>
      </div>
    </header>
  )
}
