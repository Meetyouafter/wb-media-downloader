import { fetchJson } from '@shared/api'
import { WB_UPSTREAMS_ENDPOINT } from '@shared/config'
import { UPSTREAMS_TIMEOUT } from '../config'
import type { UpstreamsResponse } from '../model/types'

/**
 * Карты маршрутов CDN.
 *
 * Своим таймаутом ограничиваем и медленный ответ, а не только недоступность: сетевого
 * таймаута браузера тут ждать незачем, снимок карт отдаётся мгновенно (см. `useUpstreams`).
 *
 * Сбой пробрасывается наверх, а не подменяется снимком: иначе запрос никогда не «падает»,
 * а значит не работают ни ретраи, ни признак того, что адреса собраны из снимка.
 */
export async function getUpstreams(signal?: AbortSignal): Promise<UpstreamsResponse> {
  const timeout = AbortSignal.timeout(UPSTREAMS_TIMEOUT)

  return fetchJson<UpstreamsResponse>(
    WB_UPSTREAMS_ENDPOINT,
    signal ? AbortSignal.any([signal, timeout]) : timeout,
  )
}
