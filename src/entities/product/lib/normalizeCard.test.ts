import cardWithVideo from '../__fixtures__/card-with-video.json'
import cardWithoutVideo from '../__fixtures__/card-without-video.json'
import type { ProductCardResponse } from '../model/types'
import { normalizeCard } from './normalizeCard'

/** Фикстуры — живые ответы `u-card/cards/v4/detail`, снятые из DevTools. */
const withVideo = cardWithVideo as ProductCardResponse
const withoutVideo = cardWithoutVideo as ProductCardResponse

describe('normalizeCard', () => {
  it('разворачивает pics в индексы фотографий, начиная с 1', () => {
    const product = normalizeCard(withVideo)

    expect(product.id).toBe(604174866)
    expect(product.photoIndexes).toHaveLength(20)
    expect(product.photoIndexes[0]).toBe(1)
    expect(product.photoIndexes.at(-1)).toBe(20)
  })

  it('одинаково работает на карточке с другим числом фотографий', () => {
    const product = normalizeCard(withoutVideo)

    expect(product.id).toBe(604174156)
    expect(product.photoIndexes).toHaveLength(5)
    expect(product.photoIndexes.at(-1)).toBe(5)
  })

  it('оставляет в модели только доменные поля, без сырых полей ответа', () => {
    const product = normalizeCard(withVideo)

    expect(Object.keys(product).sort()).toEqual(['brand', 'id', 'name', 'photoIndexes'])
  })

  it('распознаёт пустой products как «артикул не найден»', () => {
    expect(() => normalizeCard({ products: [] })).toThrow('не найдена')
  })
})
