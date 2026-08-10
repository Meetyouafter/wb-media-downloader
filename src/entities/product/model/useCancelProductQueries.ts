import { useCallback } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { productKeys } from './queryKeys'

/**
 * Отменяет незавершённые запросы карточки при закрытии модалки
 */
export function useCancelProductQueries(): () => void {
  const queryClient = useQueryClient()

  return useCallback(() => {
    void queryClient.cancelQueries({ queryKey: productKeys.all })
  }, [queryClient])
}
