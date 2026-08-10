import { fetchJson } from '@shared/api'
import { UPSTREAMS_ENDPOINT, UPSTREAMS_TIMEOUT } from '../config'
import type { UpstreamsResponse } from '../model/types'

/**
 * Карты маршрутов CDN.
 */
export async function getUpstreams(): Promise<UpstreamsResponse> {
  return fetchJson<UpstreamsResponse>(UPSTREAMS_ENDPOINT, AbortSignal.timeout(UPSTREAMS_TIMEOUT))
}
