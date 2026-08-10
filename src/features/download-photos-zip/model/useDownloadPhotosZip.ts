import { ImageSize, useMediaUrls } from '@shared/cdn'
import type { BlobDownload } from '@shared/lib'
import { useBlobDownload } from '@shared/lib'
import { buildPhotosZip } from '../lib/buildPhotosZip'
import { photosZipFileName } from '../lib/fileNames'
import type { DownloadPhotosVariables } from './types'

/**
 * Скачивание выбранных фотографий одним архивом.
 *
 * В архив идёт максимальный размер (`big`), а не превью из сетки: сетка тянет мелкие файлы
 * для показа, скачивание — полные, и только для выбранных номеров.
 */
export function useDownloadPhotosZip(): BlobDownload<DownloadPhotosVariables> {
  const { builders } = useMediaUrls()

  return useBlobDownload({
    build: ({ nm, indexes }, { signal, onProgress }) =>
      buildPhotosZip({
        nm,
        photos: indexes.map((index) => ({
          index,
          url: builders.imageUrl(nm, index, ImageSize.Full),
        })),
        signal,
        onProgress,
      }),
    fileName: ({ nm }) => photosZipFileName(nm),
  })
}
