interface PillProps {
  active: boolean
  onClick: () => void
  /** md — обычная «таблетка» (вкладки, фильтры), sm — компактный чип. */
  size?: 'sm' | 'md'
  disabled?: boolean
  /** Подсказка при наведении — для сокращённых подписей («JS» → «JavaScript»). */
  title?: string
  /** Может сжиматься в ряду: подпись, которая не влезла, обрежется многоточием. */
  shrink?: boolean
  children: React.ReactNode
}

// Единая «таблетка»-переключатель для вкладок, фильтров-чипов и выбора значений.
// Активная — акцентная заливка, неактивная — контурная с подсветкой по hover.
// Шире своего ряда не бывает: длинное название книги на телефоне обрезается
// многоточием, а не растягивает страницу вбок.
function Pill({ active, onClick, size = 'md', disabled, title, shrink, children }: PillProps) {
  const sizing = size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm'
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      disabled={disabled}
      title={title}
      className={`max-w-full truncate rounded-btn border font-medium disabled:opacity-60 ${
        shrink ? 'min-w-0' : 'shrink-0'
      } ${sizing} ${
        active
          ? 'border-accent bg-accent text-on-accent'
          : 'border-line bg-surface text-ink-soft transition-colors duration-200 hover:border-ink hover:text-ink'
      }`}
    >
      {children}
    </button>
  )
}

export default Pill
