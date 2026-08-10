import { fetchBlob } from '@shared/api'
import { createZip } from '@shared/lib'
import type { ZipEntry } from '@shared/lib'
import { PHOTO_FETCH_CONCURRENCY } from '../config'
import { buildPhotosZip } from './buildPhotosZip'
import type { PhotoSource } from './buildPhotosZip'

// Мокаются модули, а не бочки: `mapWithConcurrency` из того же `@shared/lib` нужен настоящий.
jest.mock('@shared/api/fetchBlob', () => ({ fetchBlob: jest.fn() }))
jest.mock('@shared/lib/zip/createZip', () => ({ createZip: jest.fn() }))

const fetchBlobMock = fetchBlob as jest.MockedFunction<typeof fetchBlob>
const createZipMock = createZip as jest.MockedFunction<typeof createZip>

const NM = 604174866
const ZIP = new Blob(['zip'])

const photos = (count: number): PhotoSource[] =>
  Array.from({ length: count }, (_, i) => ({ index: i + 1, url: `https://cdn.test/${String(i + 1)}.webp` }))

/** Забирает всё, что отдаёт фича, — как это делает настоящий архиватор. */
function captureEntries() {
  const entries: ZipEntry[] = []

  createZipMock.mockImplementation(async (source) => {
    for await (const entry of source) {
      entries.push(entry)
    }

    return ZIP
  })

  return entries
}

function run(
  count: number,
  onProgress: (loaded: number, total: number) => void = () => undefined,
) {
  return buildPhotosZip({
    nm: NM,
    photos: photos(count),
    signal: new AbortController().signal,
    onProgress,
  })
}

describe('buildPhotosZip', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    fetchBlobMock.mockImplementation((url) => Promise.resolve(new Blob([url])))
  })

  it('складывает фотографии в архив под именами вида {артикул}_{номер}.webp', async () => {
    const entries = captureEntries()

    await expect(run(3)).resolves.toBe(ZIP)
    expect(entries.map((entry) => entry.name)).toEqual([
      '604174866_1.webp',
      '604174866_2.webp',
      '604174866_3.webp',
    ])
  })

  it('сообщает прогресс сразу и на каждой скачанной фотографии', async () => {
    captureEntries()
    const onProgress = jest.fn()

    await run(3, onProgress)

    // Первый вызов — до сети: количество выбранных фотографий известно заранее.
    expect(onProgress.mock.calls).toEqual([
      [0, 3],
      [1, 3],
      [2, 3],
      [3, 3],
    ])
  })

  it('не заваливает CDN залпом: одновременно не больше заданного числа запросов', async () => {
    captureEntries()
    let active = 0
    let peak = 0

    fetchBlobMock.mockImplementation(async (url) => {
      active += 1
      peak = Math.max(peak, active)
      await Promise.resolve()
      active -= 1

      return new Blob([url])
    })

    await run(PHOTO_FETCH_CONCURRENCY * 3)

    expect(peak).toBe(PHOTO_FETCH_CONCURRENCY)
  })

  it('передаёт сигнал отмены в каждый запрос', async () => {
    captureEntries()
    const controller = new AbortController()

    await buildPhotosZip({
      nm: NM,
      photos: photos(2),
      signal: controller.signal,
      onProgress: () => undefined,
    })

    expect(fetchBlobMock).toHaveBeenCalledTimes(2)
    expect(fetchBlobMock).toHaveBeenLastCalledWith(expect.any(String), controller.signal)
  })
})
