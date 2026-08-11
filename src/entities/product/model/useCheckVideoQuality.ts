import { useQueryClient } from '@tanstack/react-query'
import { useCallback } from 'react'
import { urlExists } from '@shared/api'
import type { VideoQuality } from '@shared/cdn'
import { productKeys } from './queryKeys'
import { useVideoPlaylistUrl } from './useVideoPlaylistUrl'

/**
 * Есть ли у карточки видео в таком качестве. Ответ кэшируется вечно: перезалить видео
 * в другом качестве, пока модалка открыта, никто не успеет.
 */
export function useCheckVideoQuality(): (nm: number, quality: VideoQuality) => Promise<boolean> {
  const queryClient = useQueryClient()
  const playlistUrl = useVideoPlaylistUrl()

  return useCallback(
    (nm, quality) =>
      queryClient.fetchQuery({
        queryKey: productKeys.videoQuality(nm, quality),
        queryFn: ({ signal }) => urlExists(playlistUrl(nm, quality), signal),
        staleTime: Infinity,
      }),
    [queryClient, playlistUrl],
  )
}
