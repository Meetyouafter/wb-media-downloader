import { useMemo } from 'react'
import { collectRanges } from '../lib/resolveHost'
import { productCardUrl, productImageUrl, productVideoUrl } from '../lib/productMediaUrl'
import type { ImageSize, VideoQuality } from './types'
import { useUpstreams } from './useUpstreams'

export interface MediaUrlBuilders {
  cardUrl: (nm: number) => string
  imageUrl: (nm: number, index: number, size: ImageSize) => string
  videoUrl: (nm: number, quality: VideoQuality, name: string) => string
}

export interface MediaUrlsState {
  builders: MediaUrlBuilders
  isSnapshot: boolean
}

export function useMediaUrls(): MediaUrlsState {
  const { routeMaps, isSnapshot } = useUpstreams()

  const builders = useMemo<MediaUrlBuilders>(() => {
    // Разворачиваем карты один раз на загрузку, а не на каждый вызов
    const imageRanges = collectRanges(routeMaps.mediabasket_route_map)
    const videoRanges = collectRanges(routeMaps.videonme_route_map)

    return {
      cardUrl: (nm) => productCardUrl(nm, imageRanges),
      imageUrl: (nm, index, size) => productImageUrl({ nm, ranges: imageRanges, size, index }),
      videoUrl: (nm, quality, name) => productVideoUrl({ nm, ranges: videoRanges, quality, name }),
    }
  }, [routeMaps])

  return { builders, isSnapshot }
}
