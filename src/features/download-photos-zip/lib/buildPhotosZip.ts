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
  onProgress: (loaded: number) => void
}

/**
 * Скачать фотографии и сложить их в один архив.
 */
export async function buildPhotosZip({
  nm,
  photos,
  signal,
  onProgress,
}: BuildPhotosZipParams): Promise<Blob> {
  let loaded = 0

  const entries = mapWithConcurrency(photos, PHOTO_FETCH_CONCURRENCY, async (photo) => {
    const input = await fetchBlob(photo.url, signal)

    loaded += 1
    onProgress(loaded)

    return { name: photoFileName(nm, photo.index), input }
  })

  return await createZip(entries)
}
