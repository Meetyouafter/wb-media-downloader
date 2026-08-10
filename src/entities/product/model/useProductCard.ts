import { skipToken, useQuery } from '@tanstack/react-query'
import { useMediaUrls } from '@entities/cdn'
import { getProductCard } from '../api/getProductCard'
import { CARD_MAX_RETRIES, CARD_STALE_TIME } from '../config'
import { parseProductCard } from '../lib/parseProductCard'
import { ProductNotFoundError } from './errors'
import { productKeys } from './queryKeys'

/**
 * Карточка товара по артикулу.
 */
export function useProductCard(nm: number | null) {
  const { builders } = useMediaUrls()

  return useQuery({
    queryKey: productKeys.card(nm),
    queryFn:
      nm !== null
        ? async ({ signal }) =>
            parseProductCard(await getProductCard(builders.cardUrl(nm), nm, signal))
        : skipToken,
    staleTime: CARD_STALE_TIME,
    retry: (failureCount, error) =>
      !(error instanceof ProductNotFoundError) && failureCount < CARD_MAX_RETRIES,
  })
}
