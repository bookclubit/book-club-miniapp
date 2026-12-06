import { Link } from 'react-router-dom'
import { mediaUrl } from '../lib/api'
import { plural } from '../lib/format'
import type { IndexSpeaker } from '../types'
import Icon from './Icon'

// Карточка спикера: аватар, имя, краткое описание и число докладов.
// Вся карточка — ссылка на профиль спикера.
function SpeakerCard({ speaker, talkCount }: { speaker: IndexSpeaker; talkCount: number }) {
  const avatar = mediaUrl(speaker.avatar)
  return (
    <Link to={`/speaker/${speaker.id}`} className="collection-card">
      <div className="speaker-card-photo">
        {avatar ? (
          <img src={avatar} alt="" width={240} height={180} loading="lazy" />
        ) : (
          <Icon name="user" size={36} />
        )}
      </div>
      <h2 className="collection-title mt-3">{speaker.name}</h2>
      {speaker.bio ? (
        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-ink-soft">{speaker.bio}</p>
      ) : null}
      <span className="mt-auto pt-3 text-sm text-ink-faint">
        {talkCount > 0
          ? `${talkCount} ${plural(talkCount, 'доклад', 'доклада', 'докладов')}`
          : 'Пока без докладов'}
      </span>
    </Link>
  )
}

export default SpeakerCard
