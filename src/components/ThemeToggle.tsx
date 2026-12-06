import { useEffect, useState } from 'react'
import Icon from './Icon'

type Theme = 'light' | 'dark'

// Текущая тема из DOM (инит-скрипт в index.html ставит data-theme до отрисовки).
function currentTheme(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
}

// Кнопка переключения светлой/тёмной темы; выбор хранится в localStorage.
function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(currentTheme)

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.dataset.theme = 'dark'
    } else {
      delete document.documentElement.dataset.theme
    }
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0f0f10' : '#fafafa')
    try {
      localStorage.setItem('theme', theme)
    } catch {
      // localStorage недоступен — тема просто не сохранится
    }
  }, [theme])

  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      aria-label={isDark ? 'Включить светлую тему' : 'Включить тёмную тему'}
      title={isDark ? 'Светлая тема' : 'Тёмная тема'}
      className="btn-ghost theme-toggle"
    >
      <Icon name={isDark ? 'sun' : 'moon'} size={20} />
    </button>
  )
}

export default ThemeToggle
