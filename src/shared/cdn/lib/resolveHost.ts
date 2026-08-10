import type { HostRange, RangeRouteMap } from '../model/types'

/**
 * Находит хост, обслуживающий указанный том.
 */
export function resolveHost(ranges: HostRange[], vol: number): string {
  const range = ranges.find(
    ({ vol_range_from, vol_range_to }) => vol >= vol_range_from && vol <= vol_range_to,
  )

  if (!range) {
    throw new Error(`Не найден CDN-хост для тома ${String(vol)}`)
  }

  return range.host
}

/**
 * Разворачивает карту маршрутов из ответа upstreams в плоский список диапазонов.
 */
export function collectRanges(routeMap: RangeRouteMap[]): HostRange[] {
  return routeMap.flatMap(({ hosts }) => hosts)
}
