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

  it('оставляет карточку без фотографий, если в ней есть видео', () => {
    const videoOnly = { ...CARD, media: { has_video: true } }

    expect(parseProductCard(videoOnly)).toMatchObject({ photoIndexes: [], hasVideo: true })
  })
})
