import { useQuery } from '@tanstack/react-query'
import { getUpstreams } from '../api/getUpstreams'

/**
 * Запрос карт маршрутов запрашивается один раз на сессию: он общий для всех артикулов
 * и меняется исключительно редко, поэтому ни устаревать, ни вычищаться им незачем.
 */
export function useUpstreams() {
  return useQuery({
    queryKey: ['cdn', 'upstreams'],
    queryFn: ({ signal }) => getUpstreams(signal),
    staleTime: Infinity,
    gcTime: Infinity,
  })
}
