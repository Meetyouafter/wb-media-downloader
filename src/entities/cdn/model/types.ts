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

/**
 * Размеры изображений в путях CDN — только те, что использует приложение:
 */
export enum ImageSize {
  Preview = 'c246x328',
  Full = 'big',
}

/**
 * Качества видео в путях CDN. Имена — от значений: `Hq` для `720p` читалось бы
 * как «высокое качество», хотя это худшее из трёх.
 */
export enum VideoQuality {
  P1440 = '1440p',
  P1080 = '1080p',
  P720 = '720p',
}
