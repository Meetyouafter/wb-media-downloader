import { useQuery } from '@tanstack/react-query'
import { getUpstreams } from '../api/getUpstreams'
import { UPSTREAMS_SNAPSHOT } from '../api/upstreamsSnapshot'
import { UPSTREAMS_STALE_TIME } from '../config'
import { cdnKeys } from './queryKeys'
import type { UpstreamsRouteMaps } from './types'

export interface UpstreamsState {
  routeMaps: UpstreamsRouteMaps
  /** Живой запрос исчерпал ретраи, адреса собираются из снимка карт и могли устареть. */
  isSnapshot: boolean
}

/**
 * Карты маршрутов CDN.
 *
 * Стартуем со снимка карт, а живой ответ подтягиваем фоном: эндпоинт отвечает от секунды
 * до полутора десятков, а на нём завязано вообще всё — без карт не построить ни адрес
 * карточки, ни адреса фотографий.
 */
export function useUpstreams(): UpstreamsState {
  const { data, isError } = useQuery({
    queryKey: cdnKeys.upstreams(),
    queryFn: () => getUpstreams(),
    initialData: UPSTREAMS_SNAPSHOT,
    initialDataUpdatedAt: 0,
    staleTime: UPSTREAMS_STALE_TIME,
    gcTime: Infinity,
  })

  return {
    routeMaps: data.recommend,
    isSnapshot: isError && data === UPSTREAMS_SNAPSHOT,
  }
}
