import type { VideoQuality } from '@entities/cdn'
import { VIDEO_QUALITY_ORDER } from '../config'

export interface ProductVideo {
  playlistUrl: string
  quality: VideoQuality
}

/**
 * Ищет плейлист видео карточки, перебирая качества сверху вниз.
 *
 *
 * Перебор последовательный: на первом попадании выходим, остальные запросы не нужны.
 */
export async function findProductVideo(
  buildUrl: (quality: VideoQuality) => string,
  exists: (url: string) => Promise<boolean>,
): Promise<ProductVideo | null> {
  for (const quality of VIDEO_QUALITY_ORDER) {
    const playlistUrl = buildUrl(quality)

    if (await exists(playlistUrl)) {
      return { playlistUrl, quality }
    }
  }

  return null
}
