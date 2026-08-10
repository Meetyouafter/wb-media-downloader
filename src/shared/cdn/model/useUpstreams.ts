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
 * карточки, ни адреса фотографий. `initialDataUpdatedAt: 0` помечает снимок устаревшим
 * сразу, чтобы фоновый запрос состоялся; со `staleTime: Infinity` он бы не состоялся
 * никогда — «устаревший в нулевой момент» плюс бесконечная свежесть даёт свежие данные,
 * и приложение навсегда осталось бы на снимке.
 */
export function useUpstreams(): UpstreamsState {
  const { data, isError } = useQuery({
    queryKey: cdnKeys.upstreams(),
    queryFn: ({ signal }) => getUpstreams(signal),
    initialData: UPSTREAMS_SNAPSHOT,
    initialDataUpdatedAt: 0,
    staleTime: UPSTREAMS_STALE_TIME,
    gcTime: Infinity,
  })

  return {
    routeMaps: data.recommend,
    // Ошибка сама по себе ничего не значит: живые карты могли доехать раньше, а упасть —
    // фоновое обновление. Признак снимка — именно ошибка при данных, которые остались снимком.
    isSnapshot: isError && data === UPSTREAMS_SNAPSHOT,
  }
}
