import { urlExists } from './urlExists'

/** В jsdom `fetch` нет, поэтому подменяем свойство, а не шпионим за ним. */
const originalFetch = globalThis.fetch

const URL_UNDER_TEST = 'https://cdn.test/hls/1440p/index.m3u8'

/** В jsdom нет и `Response`, поэтому отдаём то немногое, что читает `urlExists`. */
const response = (status: number) =>
  ({ ok: status >= 200 && status < 300, status, body: null }) as Response

/** CDN, отвечающий на `HEAD` одним статусом, а на `GET` — другим. */
function respondWith(headStatus: number, getStatus: number) {
  const fetchMock = jest.fn((_url: string, init?: RequestInit) =>
    Promise.resolve(response(init?.method === 'HEAD' ? headStatus : getStatus)),
  )

  globalThis.fetch = fetchMock as unknown as typeof globalThis.fetch

  return fetchMock
}

describe('urlExists', () => {
  afterEach(() => {
    globalThis.fetch = originalFetch
  })

  it('обходится одним HEAD, когда файл есть', async () => {
    const fetchMock = respondWith(200, 500)

    await expect(urlExists(URL_UNDER_TEST)).resolves.toBe(true)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('считает файл отсутствующим на 404, не проверяя повторно', async () => {
    const fetchMock = respondWith(404, 206)

    await expect(urlExists(URL_UNDER_TEST)).resolves.toBe(false)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('переспрашивает диапазоном, если эдж запретил сам HEAD', async () => {
    const fetchMock = respondWith(405, 206)

    await expect(urlExists(URL_UNDER_TEST)).resolves.toBe(true)
    expect(fetchMock).toHaveBeenLastCalledWith(URL_UNDER_TEST, {
      headers: { Range: 'bytes=0-0' },
      signal: undefined,
    })
  })

  it('не выдумывает файл, если и диапазон не отдан', async () => {
    respondWith(403, 404)

    await expect(urlExists(URL_UNDER_TEST)).resolves.toBe(false)
  })
})
