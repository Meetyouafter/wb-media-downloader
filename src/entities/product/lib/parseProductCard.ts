import { MAX_PHOTO_COUNT } from '../config'
import type { Product } from '../model/types'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function requireRecord(source: Record<string, unknown>, field: string): Record<string, unknown> {
  const value = source[field]

  if (!isRecord(value)) {
    throw new Error(`Поле ${field} в карточке не объект`)
  }

  return value
}

function requireNumber(source: Record<string, unknown>, field: string): number {
  const value = source[field]

  if (typeof value !== 'number') {
    throw new Error(`Поле ${field} в карточке не число`)
  }

  return value
}

/** Счётчик, из которого разворачивается список индексов фотографий. */
function requireCount(source: Record<string, unknown>, field: string): number {
  const value = requireNumber(source, field)

  if (!Number.isInteger(value) || value < 0 || value > MAX_PHOTO_COUNT) {
    throw new Error(`Поле ${field} в карточке не похоже на количество фотографий: ${String(value)}`)
  }

  return value
}

function requireString(source: Record<string, unknown>, field: string): string {
  const value = source[field]

  if (typeof value !== 'string') {
    throw new Error(`Поле ${field} в карточке не строка`)
  }

  return value
}

/**
 * Разбирает `card.json` с CDN в доменную модель.
 *
 * Ответ приходит как `unknown` и проверяется по факту: схема WB недокументирована, и молча
 * разъехавшееся поле должно давать внятную ошибку здесь, а не `undefined` где-то в разметке.
 * Проверяются ровно используемые поля — остальные три десятка не наше дело.
 *
 * `media.has_video` в ответе присутствует, только когда видео есть: у карточки без видео поля
 * нет вовсе, поэтому отсутствие читается как «нет» (см. README).
 */
export function parseProductCard(response: unknown): Product {
  if (!isRecord(response)) {
    throw new Error('Карточка не является объектом')
  }

  const media = requireRecord(response, 'media')
  const selling = requireRecord(response, 'selling')
  const photoCount = requireCount(media, 'photo_count')

  return {
    id: requireNumber(response, 'nm_id'),
    name: requireString(response, 'imt_name'),
    brand: requireString(selling, 'brand_name'),
    photoIndexes: Array.from({ length: photoCount }, (_, index) => index + 1),
    hasVideo: media.has_video === true,
  }
}
