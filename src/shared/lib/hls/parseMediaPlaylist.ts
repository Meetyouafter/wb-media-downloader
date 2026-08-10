/**
 * Теги, по которым медиа-плейлист опознаётся как неподходящий для простой склейки сегментов.
 */
const MASTER_PLAYLIST_TAG = '#EXT-X-STREAM-INF'
const MAP_TAG = '#EXT-X-MAP'
const KEY_TAG = '#EXT-X-KEY'

/** `METHOD=NONE` в `#EXT-X-KEY` означает «дальше идёт незашифрованный участок». */
const NO_ENCRYPTION = /METHOD=NONE/

/**
 * Разбирает медиа-плейлист HLS в список адресов сегментов — в порядке воспроизведения.
 *
 * Разбор намеренно узкий: поддерживается ровно та форма плейлиста, которую отдаёт CDN
 * Wildberries (VOD, версия 3, сегменты MPEG-TS относительными путями). Всё остальное —
 * мастер-плейлист, шифрование, fMP4 — распознаётся и падает с внятной ошибкой. Молча
 * пропустить такой плейлист нельзя: ремукс собрал бы из него битый файл.
 *
 * @param playlist    содержимое `.m3u8`
 * @param playlistUrl адрес плейлиста — относительно него разрешаются пути сегментов
 */
export function parseMediaPlaylist(playlist: string, playlistUrl: string): string[] {
  const lines = playlist.split('\n').map((line) => line.trim())

  if (lines[0] !== '#EXTM3U') {
    throw new Error('Ответ CDN не похож на HLS-плейлист')
  }

  const segmentUrls: string[] = []

  for (const line of lines) {
    if (line === '') {
      continue
    }

    if (line.startsWith('#')) {
      assertSupportedTag(line)
      continue
    }

    segmentUrls.push(new URL(line, playlistUrl).toString())
  }

  if (segmentUrls.length === 0) {
    throw new Error('В плейлисте нет ни одного сегмента видео')
  }

  return segmentUrls
}

function assertSupportedTag(line: string): void {
  if (line.startsWith(MASTER_PLAYLIST_TAG)) {
    throw new Error('По адресу лежит мастер-плейлист, а не список сегментов')
  }

  if (line.startsWith(MAP_TAG)) {
    throw new Error('Сегменты видео в формате fMP4 — ремукс из MPEG-TS к ним неприменим')
  }

  if (line.startsWith(KEY_TAG) && !line.includes('METHOD=NONE')) {
    throw new Error('Видео зашифровано — скачать его без ключа нельзя')
  }
}
