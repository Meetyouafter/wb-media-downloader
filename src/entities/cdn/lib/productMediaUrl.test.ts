import upstreams from '../__fixtures__/upstreams.json'
import type { HostRange, UpstreamsResponse } from '../model/types'
import { ImageSize, VideoQuality } from '../model/types'
import { collectRanges } from './resolveHost'
import { productImageUrl, productVideoUrl } from './productMediaUrl'

const NM = 604174866

/** Фикстура — живой ответ `cdn.wbbasket.ru/api/v3/upstreams`; `method` в JSON выводится как `string`. */
const realUpstreams = upstreams as unknown as UpstreamsResponse

const imageRanges: HostRange[] = [
  { vol_range_from: 0, vol_range_to: 1000, host: 'content-01.wbcontent.net' },
  { vol_range_from: 1001, vol_range_to: 9999, host: 'content-02.wbcontent.net' },
]

const videoRanges: HostRange[] = [
  { vol_range_from: 0, vol_range_to: 11, host: 'videonme-basket-01.wbcontent.net' },
  { vol_range_from: 108, vol_range_to: 119, host: 'videonme-basket-10.wbcontent.net' },
]

describe('карты маршрутов из живого ответа upstreams', () => {
  it('фотографии резолвятся по mediabasket_route_map, а не по content_route_map', () => {
    const ranges = collectRanges(realUpstreams.recommend.mediabasket_route_map)

    expect(productImageUrl({ nm: NM, ranges, size: ImageSize.Big, index: 1 })).toBe(
      'https://basket-30.wbcontent.net/vol6041/part604174/604174866/images/big/1.webp',
    )
  })

  it('видео резолвится по videonme_route_map', () => {
    const ranges = collectRanges(realUpstreams.recommend.videonme_route_map)

    expect(
      productVideoUrl({ nm: NM, ranges, quality: VideoQuality.Large, name: 'index.m3u8' }),
    ).toBe(
      'https://videonme-basket-10.wbcontent.net/vol114/part60417/604174866/hls/1440p/index.m3u8',
    )
  })
})

describe('productImageUrl', () => {
  it('строит ссылку с томом nm/1e5 и частью nm/1e3', () => {
    expect(productImageUrl({ nm: NM, ranges: imageRanges, size: ImageSize.Big, index: 1 })).toBe(
      'https://content-02.wbcontent.net/vol6041/part604174/604174866/images/big/1.webp',
    )
  })

  it('выбирает хост по диапазону тома, а не первый попавшийся', () => {
    expect(productImageUrl({ nm: 12345678, ranges: imageRanges, size: ImageSize.Hq, index: 3 })).toBe(
      'https://content-01.wbcontent.net/vol123/part12345/12345678/images/hq/3.webp',
    )
  })

  it('падает с понятной ошибкой, если диапазон не покрывает том', () => {
    expect(() =>
      productImageUrl({ nm: 99999999999, ranges: imageRanges, size: ImageSize.Big, index: 1 }),
    ).toThrow('Не найден CDN-хост')
  })
})

describe('productVideoUrl', () => {
  it('считает том как остаток от деления на 144, а не делением', () => {
    expect(
      productVideoUrl({
        nm: NM,
        ranges: videoRanges,
        quality: VideoQuality.Large,
        name: 'index.m3u8',
      }),
    ).toBe(
      'https://videonme-basket-10.wbcontent.net/vol114/part60417/604174866/hls/1440p/index.m3u8',
    )
  })

  it('использует часть nm/1e4, отличную от части у фотографий', () => {
    const videoUrl = productVideoUrl({
      nm: NM,
      ranges: videoRanges,
      quality: VideoQuality.Hq,
      name: 'index.m3u8',
    })
    const imageUrl = productImageUrl({
      nm: NM,
      ranges: imageRanges,
      size: ImageSize.Big,
      index: 1,
    })

    expect(videoUrl).toContain('/part60417/')
    expect(imageUrl).toContain('/part604174/')
  })
})
