import { useMutation } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { DownloadProgress } from '@shared/lib'
import { isAbortError, saveBlob } from '@shared/lib'
import { buildVideoMp4 } from '../lib/buildVideoMp4'
import { videoFileName } from '../lib/fileNames'
import type { DownloadVideoMp4Result, DownloadVideoVariables } from './types'

/**
 * Скачивание видео карточки одним файлом mp4.
 */
export function useDownloadVideoMp4(): DownloadVideoMp4Result {
  const [progress, setProgress] = useState<DownloadProgress | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  const { mutate, isPending, error } = useMutation({
    mutationFn: async ({ playlistUrl }: DownloadVideoVariables) => {
      const controller = new AbortController()
      abortRef.current = controller

      // Количество сегментов известно только после плейлиста — до него показывать нечего.
      setProgress(null)

      return await buildVideoMp4({
        playlistUrl,
        signal: controller.signal,
        onProgress: (loaded, total) => {
          setProgress({ loaded, total })
        },
      })
    },
    onSuccess: (video, { nm }) => {
      saveBlob(video, videoFileName(nm))
    },
    onSettled: () => {
      abortRef.current = null
      setProgress(null)
    },
  })

  const cancel = useCallback(() => {
    abortRef.current?.abort()
  }, [])

  // Закрыли модалку или ушли со страницы — недокачанное видео никому не нужно.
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
