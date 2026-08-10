import { fetchJson } from '@shared/api'
import { CARD_QUERY_DEFAULTS, WB_CARD_ENDPOINT } from '@shared/config'
import type { ProductCardResponse } from '../model/types'

export function getProductCard(nm: number, signal?: AbortSignal): Promise<ProductCardResponse> {
  const params = new URLSearchParams({ ...CARD_QUERY_DEFAULTS, nm: String(nm) })

  return fetchJson<ProductCardResponse>(`${WB_CARD_ENDPOINT}?${params.toString()}`, signal)
}
