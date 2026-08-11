import { ProductNotFoundError } from '../model/errors'
import { parseProductCard } from './parseProductCard'

const CARD = { nm_id: 1, imt_name: 'Товар', selling: { brand_name: 'Бренд' } }

describe('parseProductCard', () => {
  it('падает с внятной ошибкой, если ответ не похож на карточку', () => {
    expect(() => parseProductCard({ nm_id: 1 })).toThrow('media')
  })

  it('падает с указанием поля, если схема ответа разъехалась', () => {
    const brokenCount = { ...CARD, media: { photo_count: 'три' } }

    expect(() => parseProductCard(brokenCount)).toThrow('photo_count')
  })

  it('считает карточку без фотографий и видео ненайденной', () => {
    expect(() => parseProductCard({ ...CARD, media: {} })).toThrow(ProductNotFoundError)
  })

  it('подставляет название вместо бренда, которого в карточке нет', () => {
    // Так выглядит `selling` у артикула 1000 на живом CDN: только `supplier_id`.
    const noBrand = { ...CARD, media: { photo_count: 1 }, selling: { supplier_id: 328 } }

    expect(parseProductCard(noBrand)).toMatchObject({ brand: 'Товар', name: 'Товар' })
  })

  it('падает с указанием поля, если бренд в карточке есть, но не строка', () => {
    const brokenBrand = { ...CARD, media: { photo_count: 1 }, selling: { brand_name: 42 } }

    expect(() => parseProductCard(brokenBrand)).toThrow('brand_name')
  })

  it('оставляет карточку без фотографий, если в ней есть видео', () => {
    const videoOnly = { ...CARD, media: { has_video: true } }

    expect(parseProductCard(videoOnly)).toMatchObject({ photoIndexes: [], hasVideo: true })
  })
})
