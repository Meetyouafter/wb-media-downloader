import { useQueryClient } from '@tanstack/react-query'
import { useCallback } from 'react'
import { urlExists } from '@shared/api'
import type { Size } from '@shared/cdn'
import { useMediaUrls } from '@shared/cdn'
import { productKeys } from './queryKeys'

/**
 * Есть ли у карточки фотографии в таком размере.
 * Проверяется одна фотография, а ключ кэша — только артикул и размер: CDN заливает карточку
 * целиком, поэтому набор размеров одинаков для всех её фотографий. Ответ живёт вечно —
 * пользователь может открыть меню и ткнуть в тот же размер второй раз.
 */
export function useCheckPhotoSize(): (
  nm: number,
  index: number,
  size: Size,
) => Promise<boolean> {
  const queryClient = useQueryClient()
  const { builders } = useMediaUrls()

  return useCallback(
    (nm, index, size) =>
      queryClient.fetchQuery({
        queryKey: productKeys.photoSize(nm, size),
        queryFn: ({ signal }) => urlExists(builders.imageUrl(nm, index, size), signal),
        staleTime: Infinity,
      }),
    [queryClient, builders],
  )
}
