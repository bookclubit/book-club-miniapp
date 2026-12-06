import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../lib/useAuth'
import { activeSection, NAV_SECTIONS } from './nav-sections'
import ThemeToggle from './ThemeToggle'

function Header() {
  const { pathname } = useLocation()
  const { user } = useAuth()
  const section = activeSection(pathname)

  return (
    <header className="site-header">
      <Link to="/" className="site-brand">
        <img src="/logo-white.png" alt="" width="28" height="28" className="logo-mark-light" />
        <img src="/logo-black.png" alt="" width="28" height="28" className="logo-mark-dark" />
        Книжный клуб
      </Link>

      <nav className="site-nav" aria-label="Основная навигация">
        {NAV_SECTIONS.map(({ to, label }) => (
          <Link
            key={to}
            to={to}
            aria-current={section === to ? (pathname === to ? 'page' : 'location') : undefined}
          >
            {to === '/account' && user?.photo_url ? (
              <img src={user.photo_url} alt="" width="20" height="20" className="rounded-full object-cover" />
            ) : null}
            {label}
          </Link>
        ))}
      </nav>

      <div className="site-actions">
        <ThemeToggle />
      </div>
    </header>
  )
}

export default Header
