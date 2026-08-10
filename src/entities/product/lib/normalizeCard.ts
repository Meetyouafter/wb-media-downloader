import type { Product, ProductCardResponse } from '../model/types'

/**
 * Приводит ответ карточки к доменной модели.
 */
export function normalizeCard(response: ProductCardResponse): Product {
  const [dto] = response.products

  if (!dto) {
    throw new Error('Карточка с таким артикулом не найдена')
  }

  return {
    id: dto.id,
    name: dto.name,
    brand: dto.brand,
    photoIndexes: Array.from({ length: dto.pics }, (_, index) => index + 1),
  }
}
