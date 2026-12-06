import type { IconName } from './Icon'

export const NAV_SECTIONS: { to: string; label: string; icon: IconName }[] = [
  { to: '/', label: 'Главная', icon: 'home' },
  { to: '/books', label: 'Книги', icon: 'book' },
  { to: '/meetings', label: 'Встречи', icon: 'calendar' },
  { to: '/speakers', label: 'Спикеры', icon: 'users' },
  { to: '/account', label: 'Профиль', icon: 'user' },
]

export function activeSection(pathname: string) {
  const section = pathname.split('/')[1]
  if (section === 'book' || section === 'author') return '/books'
  if (section === 'speaker') return '/speakers'
  if (section === 'join') return '/account'
  return `/${section}`
}
