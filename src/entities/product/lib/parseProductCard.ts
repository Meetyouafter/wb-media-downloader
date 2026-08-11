import { MAX_PHOTO_COUNT } from '../config'
import { ProductNotFoundError } from '../model/errors'
import type { Product } from '../model/types'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isNumber(value: unknown): value is number {
  return typeof value === 'number'
}

function isString(value: unknown): value is string {
  return typeof value === 'string'
}

/**
 * Читает поле недокументированного ответа, проверяя тип по факту.
 */
function requireField<T>(
  source: Record<string, unknown>,
  field: string,
  expected: 'объект' | 'число' | 'строка',
  isValid: (value: unknown) => value is T,
): T {
  const value = source[field]

  if (!isValid(value)) {
    throw new Error(`Поле ${field} в карточке не ${expected}`)
  }

  return value
}

/**
 * Счётчик, из которого разворачивается список индексов фотографий.
 */
function optionalCount(source: Record<string, unknown>, field: string): number {
  if (source[field] === undefined) {
    return 0
  }

  const value = requireField(source, field, 'число', isNumber)

  if (!Number.isInteger(value) || value < 0 || value > MAX_PHOTO_COUNT) {
    throw new Error(`Поле ${field} в карточке не похоже на количество фотографий: ${String(value)}`)
  }

  return value
}

/**
 * Бренд карточки, если он в ней есть.
 *
 * Есть не всегда: у части карточек в `selling` лежит только `supplier_id` — проверено на
 * живом CDN, артикул 1000. Само `selling` при этом на месте, поэтому пустой бренд — обычный
 * случай, а не разъехавшаяся схема.
 */
function optionalBrand(response: Record<string, unknown>): string | null {
  const selling = response.selling

  if (!isRecord(selling) || selling.brand_name === undefined) {
    return null
  }

  return requireField(selling, 'brand_name', 'строка', isString)
}

/**
 * Разбирает `card.json` с CDN в доменную модель.
 */
export function parseProductCard(response: unknown): Product {
  if (!isRecord(response)) {
    throw new Error('Карточка не является объектом')
  }

  const media = requireField(response, 'media', 'объект', isRecord)
  const photoCount = optionalCount(media, 'photo_count')
  const id = requireField(response, 'nm_id', 'число', isNumber)
  const hasVideo = media.has_video === true

  if (photoCount === 0 && !hasVideo) {
    throw new ProductNotFoundError(id)
  }

  const name = requireField(response, 'imt_name', 'строка', isString)

  return {
    id,
    name,
    // Карточка без бренда подписывается одним названием — см. `productTitle`.
    brand: optionalBrand(response) ?? name,
    photoIndexes: Array.from({ length: photoCount }, (_, index) => index + 1),
    hasVideo,
  }
}
