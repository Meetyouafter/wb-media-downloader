import { Transmuxer } from 'mux.js/lib/mp4/transmuxer'

/**
 * Пересобирает поток сегментов MPEG-TS в один mp4 — **без перекодирования**.
 *
 * CDN отдаёт видео как HLS: `#EXT-X-VERSION:3` и сегменты `.ts` с H.264 и AAC внутри
 * (проверено на живой карточке). ТЗ требует mp4, а MPEG-TS — другой контейнер, и переименовать
 * `.ts` в `.mp4` нельзя: часть плееров такой файл не откроет. Поэтому кадры перекладываются
 * в контейнер fMP4 как есть — качество не меняется, ffmpeg не нужен.
 *
 * Сегменты **обязаны** идти в порядке воспроизведения: ремуксер читает их как один непрерывный
 * поток и склеивает по внутренним меткам времени.
 *
 * Разбор у `mux.js` синхронный: `push` и `flush` дёргают `data` до своего возврата, поэтому
 * ждать событий отдельно не нужно.
 */
export async function remuxToMp4(segments: AsyncIterable<Uint8Array>): Promise<Blob> {
  const transmuxer = new Transmuxer({ remux: true })
  const parts: Blob[] = []

  transmuxer.on('data', (segment) => {
    // Заголовок общий на весь файл: у первого события забираем, у остальных он тот же самый.
    if (parts.length === 0) {
      parts.push(new Blob([segment.initSegment]))
    }

    parts.push(new Blob([segment.data]))
  })

  for await (const bytes of segments) {
    transmuxer.push(bytes)
  }

  transmuxer.flush()

  if (parts.length === 0) {
    throw new Error('В сегментах видео не нашлось ни одной дорожки')
  }

  return new Blob(parts, { type: 'video/mp4' })
}
