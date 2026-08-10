import { useMutation } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ImageSize, useMediaUrls } from '@entities/cdn'
import type { DownloadProgress } from '@shared/lib'
import { isAbortError, saveBlob } from '@shared/lib'
import { buildPhotosZip } from '../lib/buildPhotosZip'
import { photosZipFileName } from '../lib/fileNames'
import type { DownloadPhotosVariables, DownloadPhotosZipResult } from './types'

/**
 * Скачивание выбранных фотографий одним архивом.
 */
export function useDownloadPhotosZip(): DownloadPhotosZipResult {
  const { builders } = useMediaUrls()
  const [progress, setProgress] = useState<DownloadProgress | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  const { mutate, isPending, error } = useMutation({
    mutationFn: async ({ nm, indexes }: DownloadPhotosVariables) => {
      const controller = new AbortController()
      abortRef.current = controller

      const photos = indexes.map((index) => ({
        index,
        url: builders.imageUrl(nm, index, ImageSize.Full),
      }))
      const total = photos.length

      setProgress({ loaded: 0, total })

      return await buildPhotosZip({
        nm,
        photos,
        signal: controller.signal,
        onProgress: (loaded) => {
          setProgress({ loaded, total })
        },
      })
    },
    onSuccess: (zip, { nm }) => {
      saveBlob(zip, photosZipFileName(nm))
    },
    onSettled: () => {
      abortRef.current = null
      setProgress(null)
    },
  })

  const cancel = useCallback(() => {
    abortRef.current?.abort()
  }, [])

  // Закрыли модалку или ушли со страницы — недокачанный архив никому не нужен.
  useEffect(() => cancel, [cancel])

  return useMemo(
    () => ({
      start: mutate,
      cancel,
      isPending,
      progress,
      error: error && !isAbortError(error) ? error : null,
    }),
    [mutate, cancel, isPending, progress, error],
  )
}
