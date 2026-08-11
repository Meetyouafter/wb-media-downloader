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

/**
 * Описаны только карты с `method: 'range'`, которые нужны приложению.
 * В живом ответе есть и карты с `method: 'uuid'` (другая форма хоста) — они нам не нужны.
 */
export interface UpstreamsRouteMaps {
  /**
   * Хосты изображений товаров: `basket-NN`, тома 0..18821.
   *
   * Не `content_route_map`, хотя название и просится: та карта покрывает тома 0..7,
   * а `vol` фотографии — это `nm / 1e5`, то есть тысячи. Проверено на живом ответе.
   */
  mediabasket_route_map: RangeRouteMap[]
  /** Хосты видео товаров: `videonme-basket-NN`, тома 0..143 — ровно область значений `nm % 144`. */
  videonme_route_map: RangeRouteMap[]
}

export interface UpstreamsResponse {
  recommend: UpstreamsRouteMaps
}

/** Размеры изображений в путях CDN, от меньшего к большему. `hq` есть не у всех — см. README. */
export enum Size {
  Small = 'tm',
  Medium = 'c246x328',
  Large = 'c516x688',
  Big = 'big',
  Hq = 'hq',
}

/** Качества видео в путях CDN. Порядок «лучше → хуже» из имён не читается: он в `VIDEO_QUALITY_ORDER`. */
export enum VideoQuality {
  Large = '1440p',
  Big = '1080p',
  Hq = '720p',
}
