import { useMutation } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { isAbortError } from '../errors/isAbortError'
import type { DownloadProgress } from './progress'
import { saveBlob } from './saveBlob'

/** Что даётся сборщику файла: чем отменяться и куда сообщать прогресс. */
export interface BlobDownloadContext {
  signal: AbortSignal
  onProgress: (loaded: number, total: number) => void
}

export interface BlobDownloadOptions<V> {
  /** Собрать файл: скачать части, склеить, вернуть готовый blob. */
  build: (variables: V, context: BlobDownloadContext) => Promise<Blob>
  /** Под каким именем отдать его пользователю. */
  fileName: (variables: V) => string
}

export interface BlobDownload<V> {
  start: (variables: V) => void
  cancel: () => void
  isPending: boolean
  /** `null`, пока количество частей неизвестно — например, до загрузки плейлиста видео. */
  progress: DownloadProgress | null
  error: Error | null
}

/**
 * Скачивание составного файла: сборка → сохранение, с прогрессом и отменой.
 *
 * Общая механика для всех скачиваний приложения — фичи отличаются только тем, *что* собирают
 * (zip из фотографий, mp4 из сегментов) и как называют результат. Скачивание выражено
 * мутацией, а не запросом: это побочный эффект по клику, кэшировать его нечего, зато
 * бесплатно достаются `isPending` для дизейбла кнопок и `error` для UI.
 *
 * Отмена пользователем не показывается ошибкой: `AbortError` он вызвал сам.
 */
export function useBlobDownload<V>({ build, fileName }: BlobDownloadOptions<V>): BlobDownload<V> {
  const [progress, setProgress] = useState<DownloadProgress | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  const { mutate, isPending, error } = useMutation({
    mutationFn: async (variables: V) => {
      const controller = new AbortController()

      abortRef.current = controller
      setProgress(null)

      return await build(variables, {
        signal: controller.signal,
        onProgress: (loaded, total) => {
          setProgress({ loaded, total })
        },
      })
    },
    onSuccess: (blob, variables) => {
      saveBlob(blob, fileName(variables))
    },
    onSettled: () => {
      abortRef.current = null
      setProgress(null)
    },
  })

  const cancel = useCallback(() => {
    abortRef.current?.abort()
  }, [])

  // Закрыли модалку или ушли со страницы — недокачанный файл никому не нужен.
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
