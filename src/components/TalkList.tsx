import { bookTitleById } from '../lib/api'
import { formatDateWithYear } from '../lib/format'
import type { SpeakerTalk } from '../lib/speakers'
import MaterialLinks, { type Material } from './MaterialLinks'

// Материалы доклада: слайды и записи. Пока встреча не прошла, «запись» —
// ссылка на будущий эфир, поэтому подпись зависит от статуса встречи.
function talkMaterials(talk: SpeakerTalk): Material[] {
  return [
    ...(talk.slidesUrl
      ? [{ kind: 'slides' as const, href: talk.slidesUrl, label: 'Слайды доклада' }]
      : []),
    ...(talk.youtube
      ? [
          {
            kind: 'youtube' as const,
            href: talk.youtube,
            label: talk.finished ? 'Запись на YouTube' : 'Эфир на YouTube',
          },
        ]
      : []),
    ...(talk.vk
      ? [
          {
            kind: 'vk' as const,
            href: talk.vk,
            label: talk.finished ? 'Запись в VK' : 'Эфир в VK',
          },
        ]
      : []),
  ]
}

/**
 * Список выступлений для публичного и личного профилей.
 */
function TalkList({ talks }: { talks: SpeakerTalk[] }) {
  return (
    <ul className="talk-list">
      {talks.map((t) => (
        <li
          key={t.eventId + t.talkTitle}
          className="talk-row"
        >
          <div className="talk-date">
            {t.date ? (
              <time dateTime={t.date}>{formatDateWithYear(t.date)}</time>
            ) : t.chapterOrder ? (
              `Глава ${t.chapterOrder}`
            ) : null}
          </div>
          <div className="talk-content">
            <h3 className="talk-title">{t.talkTitle}</h3>
            <p className="talk-book">{bookTitleById(t.bookId)}</p>
            {t.pending ? (
              <span className="rounded-btn bg-accent-soft px-2 py-0.5 text-xs">заявка</span>
            ) : null}
          </div>
          <MaterialLinks items={talkMaterials(t)} />
        </li>
      ))}
    </ul>
  )
}

export default TalkList
