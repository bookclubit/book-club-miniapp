import { Link, useLocation } from 'react-router-dom'
import Icon from './Icon'
import { activeSection, NAV_SECTIONS } from './nav-sections'

// Нижняя таб-панель — только на мобильных (десктоп навигируется меню в шапке).
// Даёт приложению «нативный» вид: фиксированный бар с иконками и подписями.
function BottomNav() {
  const { pathname } = useLocation()
  const section = activeSection(pathname)

  return (
    <nav aria-label="Основная навигация" className="bottom-nav">
      <div className="bottom-nav-inner">
        {NAV_SECTIONS.map(({ to, label, icon }) => (
          <Link
            key={to}
            to={to}
            aria-current={section === to ? (pathname === to ? 'page' : 'location') : undefined}
          >
            <Icon name={icon} size={20} />
            <span>{label}</span>
          </Link>
        ))}
      </div>
    </nav>
  )
}

export default BottomNav
