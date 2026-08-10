import { fetchBlob } from '@shared/api'
import { createZip, mapWithConcurrency } from '@shared/lib'
import { PHOTO_FETCH_CONCURRENCY } from '../config'
import { photoFileName } from './fileNames'

export interface PhotoSource {
  index: number
  url: string
}

interface BuildPhotosZipParams {
  nm: number
  photos: readonly PhotoSource[]
  signal: AbortSignal
  onProgress: (loaded: number, total: number) => void
}

/**
 * Скачать фотографии и сложить их в один архив.
 *
 * Количество известно сразу, поэтому прогресс сообщается ещё до первой скачанной фотографии.
 */
export async function buildPhotosZip({
  nm,
  photos,
  signal,
  onProgress,
}: BuildPhotosZipParams): Promise<Blob> {
  const total = photos.length
  let loaded = 0

  onProgress(loaded, total)

  const entries = mapWithConcurrency(photos, PHOTO_FETCH_CONCURRENCY, async (photo) => {
    const input = await fetchBlob(photo.url, signal)

    loaded += 1
    onProgress(loaded, total)

    return { name: photoFileName(nm, photo.index), input }
  })

  return await createZip(entries)
}
