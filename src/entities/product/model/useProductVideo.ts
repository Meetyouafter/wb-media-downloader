import { skipToken, useQuery } from '@tanstack/react-query'
import { useMediaUrls } from '@entities/cdn'
import { urlExists } from '@shared/api'
import { PLAYLIST_NAME } from '../config'
import { findProductVideo } from '../lib/findProductVideo'
import { productKeys } from './queryKeys'
import { useProductCard } from './useProductCard'

export function useProductVideo(nm: number | null) {
  const { builders } = useMediaUrls()
  const { data: product } = useProductCard(nm)
  const canQuery = nm !== null && product?.hasVideo === true

  return useQuery({
    queryKey: productKeys.video(nm),
    queryFn: canQuery
      ? ({ signal }) =>
          findProductVideo(
            (quality) => builders.videoUrl(nm, quality, PLAYLIST_NAME),
            (url) => urlExists(url, signal),
          )
      : skipToken,
    staleTime: Infinity,
  })
}
