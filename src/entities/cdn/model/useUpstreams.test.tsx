import type { ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import { UPSTREAMS_SNAPSHOT } from '../api/upstreamsSnapshot'
import { useUpstreams } from './useUpstreams'

/** В jsdom `fetch` нет, поэтому подменяем свойство, а не шпионим за ним. */
const originalFetch = globalThis.fetch

const liveMaps = {
  recommend: {
    mediabasket_route_map: [
      { method: 'range', hosts: [{ vol_range_from: 0, vol_range_to: 99999, host: 'live.test' }] },
    ],
    videonme_route_map: [
      { method: 'range', hosts: [{ vol_range_from: 0, vol_range_to: 143, host: 'live-video.test' }] },
    ],
  },
}

function render() {
  // Ретраи отключены: проверяется поведение после того, как живой запрос сдался.
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  )

  return renderHook(() => useUpstreams(), { wrapper })
}

describe('useUpstreams', () => {
  afterEach(() => {
    globalThis.fetch = originalFetch
  })

  it('отдаёт карты из снимка сразу, не дожидаясь сети', () => {
    globalThis.fetch = () => new Promise(() => undefined)

    const { result } = render()

    expect(result.current.routeMaps).toBe(UPSTREAMS_SNAPSHOT.recommend)
    // Пока запрос в полёте, снимок ещё не «последнее слово»: предупреждать не о чем.
    expect(result.current.isSnapshot).toBe(false)
  })

  it('помечает карты снимком, когда живой запрос не прошёл', async () => {
    globalThis.fetch = () => Promise.reject(new TypeError('Failed to fetch'))

    const { result } = render()

    await waitFor(() => {
      expect(result.current.isSnapshot).toBe(true)
    })
    expect(result.current.routeMaps).toBe(UPSTREAMS_SNAPSHOT.recommend)
  })

  it('переходит на живые карты и снимает признак снимка', async () => {
    globalThis.fetch = () =>
      Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(liveMaps) } as Response)

    const { result } = render()

    await waitFor(() => {
      expect(result.current.routeMaps.mediabasket_route_map[0]?.hosts[0]?.host).toBe('live.test')
    })
    expect(result.current.isSnapshot).toBe(false)
  })
})
