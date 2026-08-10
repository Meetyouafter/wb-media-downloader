import { fetchBytes, fetchText } from '@shared/api'
import { mapWithConcurrency, parseMediaPlaylist } from '@shared/lib'
import { SEGMENT_FETCH_CONCURRENCY } from '../config'
import { remuxToMp4 } from './remuxToMp4'

interface BuildVideoMp4Params {
  playlistUrl: string
  signal: AbortSignal
  onProgress: (loaded: number, total: number) => void
}

/**
 * Скачать видео карточки и собрать из него mp4.
 *
 * Сегменты качаются с ограничением параллелизма, но отдаются `mapWithConcurrency` **в исходном
 * порядке** — на этом держится корректность ремукса, менять на `Promise.all` нельзя.
 * Скачивание и ремукс идут внахлёст: ремуксер потребляет сегменты по мере готовности,
 * а не ждёт, пока скачается весь файл.
 */
export async function buildVideoMp4({
  playlistUrl,
  signal,
  onProgress,
}: BuildVideoMp4Params): Promise<Blob> {
  const playlist = await fetchText(playlistUrl, signal)
  const segmentUrls = parseMediaPlaylist(playlist, playlistUrl)
  const total = segmentUrls.length

  let loaded = 0

  const segments = mapWithConcurrency(segmentUrls, SEGMENT_FETCH_CONCURRENCY, async (url) => {
    const bytes = await fetchBytes(url, signal)

    loaded += 1
    onProgress(loaded, total)

    return bytes
  })

  return await remuxToMp4(segments)
}
