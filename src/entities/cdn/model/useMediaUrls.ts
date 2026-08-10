import { useMemo } from 'react'
import { collectRanges } from '../lib/resolveHost'
import { productImageUrl, productVideoUrl } from '../lib/productMediaUrl'
import type { ImageSize, VideoQuality } from './types'
import { useUpstreams } from './useUpstreams'

export interface MediaUrlBuilders {
  imageUrl: (nm: number, index: number, size: ImageSize) => string
  videoUrl: (nm: number, quality: VideoQuality, name: string) => string
}

/**
 * Построители ссылок на медиа, привязанные к загруженным картам маршрутов.
 */
export function useMediaUrls() {
  const { data, isPending, error } = useUpstreams()

  const builders = useMemo<MediaUrlBuilders | null>(() => {
    if (!data) {
      return null
    }

    // Разворачиваем карты один раз на загрузку, а не на каждый вызов
    const imageRanges = collectRanges(data.recommend.mediabasket_route_map)
    const videoRanges = collectRanges(data.recommend.videonme_route_map)

    return {
      imageUrl: (nm, index, size) => productImageUrl({ nm, ranges: imageRanges, size, index }),
      videoUrl: (nm, quality, name) => productVideoUrl({ nm, ranges: videoRanges, quality, name }),
    }
  }, [data])

  return { builders, isPending, error }
}
