import { skipToken, useQuery } from '@tanstack/react-query'
import { getProductCard } from '../api/getProductCard'
import { normalizeCard } from '../lib/normalizeCard'

/**
 * Карточка товара по артикулу.
 */
export function useProductCard(nm: number | null) {
  return useQuery({
    queryKey: ['product', 'card', nm],
    queryFn: nm === null ? skipToken : ({ signal }) => getProductCard(nm, signal),
    select: normalizeCard,
  })
}
