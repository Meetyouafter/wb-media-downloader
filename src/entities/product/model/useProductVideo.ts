import { skipToken, useQuery } from '@tanstack/react-query'
import { urlExists } from '@shared/api'
import { findProductVideo } from '../lib/findProductVideo'
import { productKeys } from './queryKeys'
import { useProductCard } from './useProductCard'
import { useVideoPlaylistUrl } from './useVideoPlaylistUrl'

export function useProductVideo(nm: number | null) {
  const playlistUrl = useVideoPlaylistUrl()
  const { data: product } = useProductCard(nm)
  const canQuery = nm !== null && product?.hasVideo === true

  return useQuery({
    queryKey: productKeys.video(nm),
    queryFn: canQuery
      ? ({ signal }) =>
          findProductVideo(
            (quality) => playlistUrl(nm, quality),
            (url) => urlExists(url, signal),
          )
      : skipToken,
    staleTime: Infinity,
  })
}
