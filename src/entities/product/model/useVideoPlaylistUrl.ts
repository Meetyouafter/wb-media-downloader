import { useCallback } from 'react'
import type { VideoQuality } from '@shared/cdn'
import { useMediaUrls } from '@shared/cdn'
import { PLAYLIST_NAME } from '../config'

/**
 * Адрес HLS-плейлиста карточки в заданном качестве.
 */
export function useVideoPlaylistUrl(): (nm: number, quality: VideoQuality) => string {
  const { builders } = useMediaUrls()

  return useCallback(
    (nm, quality) => builders.videoUrl(nm, quality, PLAYLIST_NAME),
    [builders],
  )
}
