import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

type ShellProps = {
  title: string
  kicker: string
  children: ReactNode
}

export function Shell({ title, kicker, children }: ShellProps) {
  return (
    <div className="shell">
      <header className="topbar">
        <Link to="/" className="back-link">
          <span aria-hidden>←</span>
          Games
        </Link>
        <div className="topbar-titles">
          <p className="kicker">{kicker}</p>
          <h1>{title}</h1>
        </div>
        <span className="brand-mark" aria-hidden>
          ✦
        </span>
      </header>
      <main className="shell-main">{children}</main>
    </div>
  )
}
