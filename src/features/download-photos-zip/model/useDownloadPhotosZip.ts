import { useMediaUrls } from '@shared/cdn'
import type { BlobDownload } from '@shared/lib'
import { useBlobDownload } from '@shared/lib'
import { buildPhotosZip } from '../lib/buildPhotosZip'
import { photosZipFileName } from '../lib/fileNames'
import type { DownloadPhotosVariables } from './types'

/**
 * Скачивание выбранных фотографий одним архивом в выбранном размере.
 *
 * Размер сетки и размер архива независимы: сетка тянет мелкие превью для показа, архив —
 * то, что выбрал пользователь, и только для отмеченных номеров.
 */
export function useDownloadPhotosZip(): BlobDownload<DownloadPhotosVariables> {
  const { builders } = useMediaUrls()

  return useBlobDownload({
    build: ({ nm, indexes, size }, { signal, onProgress }) =>
      buildPhotosZip({
        nm,
        photos: indexes.map((index) => ({
          index,
          url: builders.imageUrl(nm, index, size),
        })),
        signal,
        onProgress,
      }),
    fileName: ({ nm, size }) => photosZipFileName(nm, size),
  })
}
