import { fetchJson } from '@shared/api'
import { WB_UPSTREAMS_ENDPOINT } from '@shared/config'
import type { UpstreamsResponse } from '../model/types'

export function getUpstreams(signal?: AbortSignal): Promise<UpstreamsResponse> {
  return fetchJson<UpstreamsResponse>(WB_UPSTREAMS_ENDPOINT, signal)
}
