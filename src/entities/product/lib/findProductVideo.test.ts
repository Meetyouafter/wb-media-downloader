import { VideoQuality } from '@entities/cdn'
import { findProductVideo } from './findProductVideo'

const buildUrl = (quality: VideoQuality) => `https://cdn.test/hls/${quality}/index.m3u8`

/** CDN, отвечающий только на перечисленные качества. */
const cdnWith = (available: VideoQuality[]) =>
  jest.fn((url: string) => Promise.resolve(available.some((quality) => url.includes(quality))))

describe('findProductVideo', () => {
  it('берёт максимальное доступное качество', async () => {
    const exists = cdnWith([VideoQuality.P1080, VideoQuality.P720])

    await expect(findProductVideo(buildUrl, exists)).resolves.toEqual({
      playlistUrl: 'https://cdn.test/hls/1080p/index.m3u8',
      quality: VideoQuality.P1080,
    })
  })

  it('останавливается на первом попадании, не перебирая остальные', async () => {
    const exists = cdnWith([VideoQuality.P1440])

    await findProductVideo(buildUrl, exists)

    expect(exists).toHaveBeenCalledTimes(1)
  })

  it('возвращает null, если не отвечает ни одно качество', async () => {
    await expect(findProductVideo(buildUrl, cdnWith([]))).resolves.toBeNull()
  })
})
