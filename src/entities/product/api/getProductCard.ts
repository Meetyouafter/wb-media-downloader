import { fetchJson, HttpError } from '@shared/api'
import { ProductNotFoundError } from '../model/errors'

/**
 * Сырая карточка с CDN. Тип — `unknown`: схема WB недокументирована и не гарантирована,
 * поэтому типизация начинается после разбора (`parseProductCard`), а не после запроса.
 *
 * Несуществующий артикул CDN отдаёт обычным 404 — переводим его в доменную ошибку, чтобы
 * выше по стеку не пришлось разбирать HTTP-статусы.
 */
export async function getProductCard(
  url: string,
  nm: number,
  signal?: AbortSignal,
): Promise<unknown> {
  try {
    return await fetchJson<unknown>(url, signal)
  } catch (error) {
    if (error instanceof HttpError && error.status === 404) {
      throw new ProductNotFoundError(nm)
    }

    throw error
  }
}
