import { buildVideoMp4 } from './buildVideoMp4'

/**
 * Вместо `mux.js` — заглушка, повторяющая его контракт: копит всё, что в неё затолкали,
 * и на `flush` отдаёт одним событием. Проверяем свою обвязку, а не чужой ремуксер:
 * порядок сегментов, прогресс и то, что заголовок попадает в файл ровно один раз.
 */
jest.mock('mux.js/lib/mp4/transmuxer', () => ({
  Transmuxer: class {
    private pushed: number[] = []
    private listener: ((segment: { initSegment: Uint8Array; data: Uint8Array }) => void) | null =
      null

    on(_event: 'data', listener: (segment: { initSegment: Uint8Array; data: Uint8Array }) => void) {
      this.listener = listener
    }

    push(bytes: Uint8Array) {
      this.pushed.push(...bytes)
    }

    flush() {
      this.listener?.({ initSegment: INIT_SEGMENT, data: new Uint8Array(this.pushed) })
    }
  },
}))

/** Байт-маркер заголовка fMP4 в заглушке ремуксера. */
const INIT_SEGMENT = new Uint8Array([0xff])

const PLAYLIST_URL = 'https://cdn.test/vol1/part1/1/hls/1440p/index.m3u8'

const PLAYLIST = `#EXTM3U
#EXT-X-VERSION:3
#EXTINF:4.433
1.ts
#EXTINF:2.6
2.ts
#EXTINF:2.866
3.ts
#EXT-X-ENDLIST
`

/** Содержимое сегмента: один байт, равный его номеру, — по нему видно порядок склейки. */
const segmentBytes = (url: string) => new Uint8Array([Number(/(\d+)\.ts$/.exec(url)?.[1])])

const originalFetch = globalThis.fetch

/** В jsdom нет ни `fetch`, ни `Response` — отдаём то немногое, что читают `fetchText`/`fetchBytes`. */
function serveCdn(delayBySegment: Record<string, number> = {}) {
  const fetchMock = jest.fn((url: string) => {
    if (url === PLAYLIST_URL) {
      return Promise.resolve({ ok: true, text: () => Promise.resolve(PLAYLIST) } as Response)
    }

    const response = {
      ok: true,
      arrayBuffer: () => Promise.resolve(segmentBytes(url).buffer),
    } as Response

    // Задержка нужна, чтобы сегменты приходили не в том порядке, в котором запрошены.
    return new Promise<Response>((resolve) => {
      setTimeout(() => {
        resolve(response)
      }, delayBySegment[url] ?? 0)
    })
  })

  globalThis.fetch = fetchMock as unknown as typeof globalThis.fetch

  return fetchMock
}

async function bytesOf(blob: Blob): Promise<number[]> {
  return [...new Uint8Array(await blob.arrayBuffer())]
}

describe('buildVideoMp4', () => {
  afterEach(() => {
    globalThis.fetch = originalFetch
  })

  it('склеивает сегменты в порядке плейлиста и ставит заголовок первым', async () => {
    serveCdn()

    const blob = await buildVideoMp4({
      playlistUrl: PLAYLIST_URL,
      signal: new AbortController().signal,
      onProgress: () => undefined,
    })

    expect(blob.type).toBe('video/mp4')
    await expect(bytesOf(blob)).resolves.toEqual([0xff, 1, 2, 3])
  })

  it('сохраняет порядок, даже когда сегменты приходят с CDN вразнобой', async () => {
    serveCdn({
      'https://cdn.test/vol1/part1/1/hls/1440p/1.ts': 30,
      'https://cdn.test/vol1/part1/1/hls/1440p/3.ts': 0,
    })

    const blob = await buildVideoMp4({
      playlistUrl: PLAYLIST_URL,
      signal: new AbortController().signal,
      onProgress: () => undefined,
    })

    await expect(bytesOf(blob)).resolves.toEqual([0xff, 1, 2, 3])
  })

  it('сообщает прогресс по сегментам — общее количество известно уже с первого', async () => {
    serveCdn()
    const onProgress = jest.fn()

    await buildVideoMp4({
      playlistUrl: PLAYLIST_URL,
      signal: new AbortController().signal,
      onProgress,
    })

    expect(onProgress.mock.calls).toEqual([
      [1, 3],
      [2, 3],
      [3, 3],
    ])
  })

  it('падает с ошибкой разбора, если по адресу лежит не плейлист', async () => {
    globalThis.fetch = jest.fn(() =>
      Promise.resolve({ ok: true, text: () => Promise.resolve('403 Forbidden') } as Response),
    )

    await expect(
      buildVideoMp4({
        playlistUrl: PLAYLIST_URL,
        signal: new AbortController().signal,
        onProgress: () => undefined,
      }),
    ).rejects.toThrow(/не похож на HLS-плейлист/)
  })
})
