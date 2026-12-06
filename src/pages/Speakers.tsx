import useSWR from 'swr'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import Loading from '../components/Loading'
import SpeakerCard from '../components/SpeakerCard'
import { fetchAllChapters, fetchClaims, fetchEvents, fetchSpeakers } from '../lib/api'
import type { ChapterTopics, TopicClaim } from '../lib/api'
import { collectSpeakerTalks } from '../lib/speakers'
import type { ClubEvent, IndexSpeaker } from '../types'

// Вкладка «Спикеры»: карточки участников клуба, которые выступали с докладами.
function Speakers() {
  const speakers = useSWR<IndexSpeaker[]>('speakers', fetchSpeakers)
  const events = useSWR<ClubEvent[]>('events', fetchEvents)
  const { data: claims } = useSWR<TopicClaim[]>('topic-claims', fetchClaims)
  // Тот же источник, что в профиле: иначе счётчик на карточке разойдётся
  // со списком докладов внутри.
  const { data: chapters } = useSWR<ChapterTopics[]>('chapters-all', fetchAllChapters)

  const counts = new Map<string, number>()
  for (const s of speakers.data ?? []) {
    counts.set(
      s.id,
      collectSpeakerTalks(events.data ?? [], s, claims ?? [], chapters ?? []).length,
    )
  }

  // Сначала активные докладчики (больше докладов), затем по алфавиту.
  const ordered = [...(speakers.data ?? [])].sort((a, b) => {
    const diff = (counts.get(b.id) ?? 0) - (counts.get(a.id) ?? 0)
    return diff !== 0 ? diff : a.name.localeCompare(b.name)
  })

  return (
    <div className="page-frame">
      <header>
        <h1 className="page-heading">Спикеры</h1>
      </header>

      <div className="mt-8">
        {speakers.isLoading ? (
          <Loading label="Загружаем спикеров…" />
        ) : speakers.error ? (
          <ErrorState message={(speakers.error as Error).message} />
        ) : ordered.length === 0 ? (
          <EmptyState
            title="Спикеров пока нет"
          />
        ) : (
          <div className="collection-grid">
            {ordered.map((speaker, i) => (
              <div
                key={speaker.id}
                className="reveal"
                style={{ '--reveal-delay': `${60 + i * 60}ms` } as React.CSSProperties}
              >
                <SpeakerCard speaker={speaker} talkCount={counts.get(speaker.id) ?? 0} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Speakers
