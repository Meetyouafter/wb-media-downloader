import { useVideoPlaylistUrl } from '@entities/product'
import type { BlobDownload } from '@shared/lib'
import { useBlobDownload } from '@shared/lib'
import { buildVideoMp4 } from '../lib/buildVideoMp4'
import { videoFileName } from '../lib/fileNames'
import type { DownloadVideoVariables } from './types'

/**
 * Скачивание видео карточки одним файлом mp4.
 *
 * Количество сегментов известно только после плейлиста, поэтому до первого сегмента
 * прогресса нет — общий хук показывает это как `progress: null`.
 */
export function useDownloadVideoMp4(): BlobDownload<DownloadVideoVariables> {
  const playlistUrl = useVideoPlaylistUrl()

  return useBlobDownload({
    build: ({ nm, quality }, { signal, onProgress }) =>
      buildVideoMp4({ playlistUrl: playlistUrl(nm, quality), signal, onProgress }),
    fileName: ({ nm, quality }) => videoFileName(nm, quality),
  })
}
