import { parseProductCard } from './parseProductCard'

describe('parseProductCard', () => {
  it('падает с внятной ошибкой, если ответ не похож на карточку', () => {
    expect(() => parseProductCard({ nm_id: 1 })).toThrow('media')
  })

  it('падает с указанием поля, если схема ответа разъехалась', () => {
    const withoutCount = { nm_id: 1, imt_name: 'Товар', selling: { brand_name: 'Бренд' }, media: {} }

    expect(() => parseProductCard(withoutCount)).toThrow('photo_count')
  })
})
