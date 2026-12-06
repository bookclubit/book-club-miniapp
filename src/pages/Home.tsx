import { Link } from 'react-router-dom'
import useSWR from 'swr'
import BookCard from '../components/BookCard'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import EventProgramCard from '../components/EventProgramCard'
import Icon from '../components/Icon'
import Loading from '../components/Loading'
import SocialLinks from '../components/SocialLinks'
import { fetchBooks, fetchClaims, fetchEvents } from '../lib/api'
import type { BookWithFolder, TopicClaim } from '../lib/api'
import { isArchived } from '../lib/events'
import type { ClubEvent } from '../types'

// Главная: интро с соцсетями, ближайшие встречи и текущая книга из book-club-data.
function Home() {
  const books = useSWR<BookWithFolder[]>('books', fetchBooks)
  const events = useSWR<ClubEvent[]>('events', fetchEvents)
  // Ошибка заявок не роняет блок встреч: темы покажем свободными с подписью.
  const claims = useSWR<TopicClaim[]>('topic-claims', fetchClaims)

  const reading = books.data?.filter(({ meta }) => meta.status === 'reading') ?? []

  // Ближайшие встречи — тем же правилом, что и вкладка «Встречи» (`isArchived`),
  // иначе главная и вкладка расходятся. Events уже отсортированы, берём две.
  const upcoming = (events.data ?? []).filter((e) => !isArchived(e)).slice(0, 2)

  return (
    <div>
      <header className="home-poster">
        <h1 className="home-title">
          Читаем техническую литературу вместе
        </h1>
        {/* Под заголовком — только приглашение: описание клуба убрано
            (август 2026), про сам клуб рассказывают встречи и книги ниже.
            Вход в /join строкой, а не баннером: второй призыв на экране
            перетягивал внимание. */}
        <p className="mt-5 text-lg text-ink-soft">
          Приходи на встречу или{' '}
          <Link to="/join" className="link-inline">
            возьми тему и выступи
          </Link>
          .
        </p>
        <SocialLinks />
      </header>

      <div className="page-frame space-y-12">
        <section>
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="section-title section-title--compact">Ближайшие встречи</h2>
            <Link to="/meetings" className="link-back group text-sm">
              Все встречи
              <Icon
                name="arrow-right"
                size={14}
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>
          </div>

          <div className="mt-5">
            {events.isLoading ? (
              <Loading label="Загружаем встречи…" />
            ) : events.error ? (
              <ErrorState message={(events.error as Error).message} />
            ) : upcoming.length === 0 ? (
              <EmptyState title="Встреч пока нет" hint="Расписание появится здесь." />
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {upcoming.map((event, i) => (
                  <div
                    key={event.id}
                    className="reveal"
                    style={{ '--reveal-delay': `${150 + i * 90}ms` } as React.CSSProperties}
                  >
                    <EventProgramCard
                      event={event}
                      claims={claims.data ?? []}
                      claimsUnavailable={Boolean(claims.error)}
                      showSlots
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="section-rule">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="section-title section-title--compact">Сейчас читаем</h2>
            <Link to="/books" className="link-back group text-sm">
              Все книги
              <Icon
                name="arrow-right"
                size={14}
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>
          </div>

          <div className="mt-5">
            {books.isLoading ? (
              <Loading label="Загружаем книги…" />
            ) : books.error ? (
              <ErrorState message={(books.error as Error).message} />
            ) : reading.length === 0 ? (
              <EmptyState title="Сейчас ничего не читаем" hint="Следующая книга — скоро." />
            ) : (
              <div className="collection-grid">
                {reading.map(({ folder, meta }, i) => (
                  <div
                    key={folder}
                    className="reveal"
                    style={{ '--reveal-delay': `${250 + i * 90}ms` } as React.CSSProperties}
                  >
                    <BookCard folder={folder} book={meta} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}

export default Home
