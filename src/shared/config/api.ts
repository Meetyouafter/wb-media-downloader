/**
 * Карточка товара.
 */
export const WB_CARD_ENDPOINT = '/wb-internal/u-card/cards/v4/detail'

/**
 * Карты маршрутов CDN. Отдаётся с `Access-Control-Allow-Origin: *`,
 */
export const WB_UPSTREAMS_ENDPOINT = 'https://cdn.wbbasket.ru/api/v3/upstreams'

/**
 * Query-параметры карточки, снятые с реального запроса.
 */
export const CARD_QUERY_DEFAULTS: Readonly<Record<string, string>> = {
  appType: '1',
  curr: 'rub',
  dest: '1259570991',
  spp: '30',
  hide_vflags: '4294967296',
  hide_dtype: '15',
  mtype: '257',
  lang: 'ru',
  ab_testing: 'false',
}
