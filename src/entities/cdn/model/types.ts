/**
 * Типы карт маршрутов CDN Wildberries (`https://cdn.wbbasket.ru/api/v3/upstreams`).
 */

/** Диапазон томов, обслуживаемый одним хостом. Имена полей — как в ответе API. */
export interface HostRange {
  vol_range_from: number
  vol_range_to: number
  host: string
}

export interface RangeRouteMap {
  method: 'range'
  hosts: HostRange[]
}

export interface UpstreamsRouteMaps {
  content_route_map: RangeRouteMap[] // Хосты изображений товаров
  videonme_route_map: RangeRouteMap[] // Хосты видео товаров
}

export interface UpstreamsResponse {
  recommend: UpstreamsRouteMaps
  origin: UpstreamsRouteMaps
  metrics_url: string
}

/**
 * Размеры изображений, от минимального к максимальному;
 */
export enum ImageSize {
  Small = 'tm',
  Medium = 'c246x328',
  Large = 'c516x688',
  Big = 'big',
  Hq = 'hq',
}

/** Качества видео, от лучшего к худшему; */
export enum VideoQuality {
  Large = '1440p',
  Big = '1080p',
  Hq = '720p',
}
