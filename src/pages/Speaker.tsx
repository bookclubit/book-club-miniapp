import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import useSWR from 'swr'
import BrandIcon from '../components/BrandIcon'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import Icon from '../components/Icon'
import Loading from '../components/Loading'
import TalkList from '../components/TalkList'
import {
  bookTitleById,
  fetchAllChapters,
  fetchClaims,
  fetchEvents,
  fetchSpeakers,
  mediaUrl,
} from '../lib/api'
import type { ChapterTopics, TopicClaim } from '../lib/api'
import { plural } from '../lib/format'
import { collectSpeakerTalks, filterTalks, talkFilterOptions } from '../lib/speakers'
import { SPEAKER_SOCIALS } from '../types'
import type { ClubEvent, IndexSpeaker } from '../types'

// Профиль спикера: описание, соцсети, доклады (новые → старые) с фильтром по книгам.
function Speaker() {
  const { id = '' } = useParams()
  const speakers = useSWR<IndexSpeaker[]>('speakers', fetchSpeakers)
  const events = useSWR<ClubEvent[]>('events', fetchEvents)
  // Ошибка заявок не роняет профиль: покажем только подтверждённые доклады.
  const claims = useSWR<TopicClaim[]>('topic-claims', fetchClaims)
  // Прошлые доклады записаны в темах глав — без них профиль пустой.
  const chapters = useSWR<ChapterTopics[]>('chapters-all', fetchAllChapters)
  const [book, setBook] = useState<string>('all')
  const [year, setYear] = useState<string>('all')

  if (speakers.isLoading || events.isLoading || chapters.isLoading) {
    return <Centered><Loading label="Загружаем профиль…" /></Centered>
  }
  if (speakers.error) {
    return <Centered><ErrorState message={(speakers.error as Error).message} /></Centered>
  }

  const speaker = speakers.data?.find((s) => s.id === id)
  if (!speaker) {
    return (
      <Centered>
        <EmptyState title="Спикер не найден" hint="Возможно, ссылка устарела." />
        <Link to="/speakers" className="link-back group mt-6 text-sm">
          <Icon name="arrow-left" size={14} />
          Все спикеры
        </Link>
      </Centered>
    )
  }

  const talks = collectSpeakerTalks(
    events.data ?? [],
    speaker,
    claims.data ?? [],
    chapters.data ?? [],
  )

  // Фильтры — книги, по которым спикер выступал, и годы докладов. Правила
  // общие с личным профилем (lib/speakers.ts).
  const options = talkFilterOptions(talks)
  const books = options.books.map((id) => ({ id, title: bookTitleById(id) ?? id }))
  const years = options.years
  const visible = filterTalks(talks, { book, year })

  const socials = SPEAKER_SOCIALS.flatMap((social) => {
    const url = speaker.socials?.[social.id]?.trim()
    if (!url) return []
    const handle = social.id === 'telegram'
      ? url.match(/^https:\/\/t\.me\/([a-z\d_]+)\/?$/i)?.[1]
      : undefined
    return [{ ...social, url, text: handle ? `@${handle}` : social.label }]
  })
  const [firstName, ...lastName] = speaker.name.split(' ')
  const avatar = mediaUrl(speaker.avatar)

  return (
    <div>
      <header className="speaker-poster">
        <h1 className="speaker-poster-title" aria-label={speaker.name}>
          <span>{firstName}</span>
          {lastName.length > 0 ? <span>{lastName.join(' ')}</span> : null}
        </h1>
        {avatar ? (
          <div className="speaker-portrait">
            <img src={avatar} alt="" width={365} height={330} />
          </div>
        ) : null}
        <div className="speaker-facts">
          <div className="speaker-fact">
            <Link to="/speakers" className="link-back">
              <Icon name="arrow-left" size={16} />
              Все спикеры
            </Link>
          </div>
          <div className="speaker-fact">
            <a href="#speaker-talks-heading" className="link-back">
              {claims.isLoading
                ? 'К докладам'
                : `${talks.length} ${plural(talks.length, 'доклад', 'доклада', 'докладов')}`}
              <Icon name="arrow-down" size={16} />
            </a>
          </div>
          {speaker.bio ? (
            <p className="speaker-bio text-ink-soft">{speaker.bio}</p>
          ) : null}
          {socials.length > 0 ? (
            <div className="speaker-fact speaker-socials">
              {socials.map((s) => (
                <a
                  key={s.id}
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  title={s.label}
                  className="speaker-social"
                >
                  <BrandIcon brand={s.id} size={19} />
                  {s.text}
                </a>
              ))}
            </div>
          ) : null}
        </div>
      </header>

      <section className="ledger-frame speaker-talks" aria-labelledby="speaker-talks-heading">
        <h2 className="section-title" id="speaker-talks-heading">Доклады</h2>

        {claims.error ? (
          <p className="mt-2 text-xs text-ink-faint">
            Заявки на доклады временно недоступны — показаны только подтверждённые доклады.
          </p>
        ) : null}

        {books.length > 1 || years.length > 1 ? (
          <div className="talk-filters" role="group" aria-label="Фильтры докладов">
            {books.length > 1 ? (
              <label className="select-wrap">
                <span className="sr-only">Книга</span>
                <select className="filter-select" value={book} onChange={(e) => setBook(e.target.value)}>
                  <option value="all">Все книги</option>
                  {books.map((b) => (
                    <option key={b.id} value={b.id}>{b.title}</option>
                  ))}
                </select>
                <Icon name="chevron" size={16} />
              </label>
            ) : null}
            {years.length > 1 ? (
              <label className="select-wrap">
                <span className="sr-only">Год</span>
                <select className="filter-select" value={year} onChange={(e) => setYear(e.target.value)}>
                  <option value="all">Все годы</option>
                  {years.map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
                <Icon name="chevron" size={16} />
              </label>
            ) : null}
          </div>
        ) : null}

        <div className="mt-3">
          {visible.length === 0 ? (
            talks.length > 0 ? (
              <EmptyState
                title="По этим фильтрам докладов нет"
                action={
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => {
                      setBook('all')
                      setYear('all')
                    }}
                  >
                    Сбросить фильтры
                  </button>
                }
              />
            ) : (
              <EmptyState title="Докладов пока нет" hint="Скоро появятся выступления." />
            )
          ) : (
            <TalkList talks={visible} />
          )}
        </div>
      </section>
    </div>
  )
}

function Centered({ children }: { children: React.ReactNode }) {
  return <div className="page-frame page-frame--narrow">{children}</div>
}

export default Speaker
