import { Link } from 'react-router-dom'
import { mediaUrl, readingProgress } from '../lib/api'
import { plural } from '../lib/format'
import type { BookMeta } from '../types'
import Icon from './Icon'

interface BookCardProps {
  folder: string // имя папки книги в book-club-data — из него строится маршрут
  book: BookMeta
}

const STATUS: Record<BookMeta['status'], { label: string; className: string }> = {
  reading: { label: 'Читаем сейчас', className: 'bg-accent-soft text-accent-strong' },
  planned: { label: 'В планах', className: 'bg-canvas text-ink-faint' },
  finished: { label: 'Прочитана', className: 'bg-success-soft text-success' },
}

// Карточка книги: обложка + мета. Вся карточка — ссылка на страницу книги.
function BookCard({ folder, book }: BookCardProps) {
  const status = STATUS[book.status]
  const cover = mediaUrl(book.cover)
  const percent = readingProgress(folder, book.total_chapters)

  return (
    <Link to={`/book/${folder}`} className="collection-card">
      <div className="book-jacket">
        {cover ? (
          <img
            src={cover}
            alt=""
            width={176}
            height={264}
            loading="lazy"
          />
        ) : (
          <Icon name="book" size={40} />
        )}
      </div>

      <span className={`mt-4 self-start rounded-btn px-2 py-0.5 text-xs font-medium ${status.className}`}>
        {status.label}
      </span>
      <h3 className="collection-title">{book.title}</h3>
      <p className="mt-1 text-sm text-ink-faint">{book.authors.map((a) => a.name).join(', ')}</p>
      <p className="mt-2 line-clamp-2 text-sm text-ink-soft">{book.description}</p>

      <div className="mt-auto pt-4">
        <div className="flex flex-wrap items-center justify-between gap-x-1 text-xs text-ink-faint">
          <span>
            {book.total_chapters} {plural(book.total_chapters, 'глава', 'главы', 'глав')}
          </span>
          <span className="font-semibold text-ink-soft">{percent}%</span>
        </div>
        <div
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Прогресс чтения"
          className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-line"
        >
          <div
            className="progress-fill h-full rounded-full bg-accent"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
    </Link>
  )
}

export default BookCard
