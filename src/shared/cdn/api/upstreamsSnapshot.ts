import type { HostRange, UpstreamsResponse } from '../model/types'

/** Хосты изображений и карточек: том — `nm / 1e5`. */
const MEDIA_HOSTS: HostRange[] = [
  { vol_range_from: 0, vol_range_to: 143, host: 'basket-01.wbcontent.net' },
  { vol_range_from: 144, vol_range_to: 287, host: 'basket-02.wbcontent.net' },
  { vol_range_from: 288, vol_range_to: 431, host: 'basket-03.wbcontent.net' },
  { vol_range_from: 432, vol_range_to: 719, host: 'basket-04.wbcontent.net' },
  { vol_range_from: 720, vol_range_to: 1007, host: 'basket-05.wbcontent.net' },
  { vol_range_from: 1008, vol_range_to: 1061, host: 'basket-06.wbcontent.net' },
  { vol_range_from: 1062, vol_range_to: 1115, host: 'basket-07.wbcontent.net' },
  { vol_range_from: 1116, vol_range_to: 1169, host: 'basket-08.wbcontent.net' },
  { vol_range_from: 1170, vol_range_to: 1313, host: 'basket-09.wbcontent.net' },
  { vol_range_from: 1314, vol_range_to: 1601, host: 'basket-10.wbcontent.net' },
  { vol_range_from: 1602, vol_range_to: 1655, host: 'basket-11.wbcontent.net' },
  { vol_range_from: 1656, vol_range_to: 1919, host: 'basket-12.wbcontent.net' },
  { vol_range_from: 1920, vol_range_to: 2045, host: 'basket-13.wbcontent.net' },
  { vol_range_from: 2046, vol_range_to: 2189, host: 'basket-14.wbcontent.net' },
  { vol_range_from: 2190, vol_range_to: 2405, host: 'basket-15.wbcontent.net' },
  { vol_range_from: 2406, vol_range_to: 2621, host: 'basket-16.wbcontent.net' },
  { vol_range_from: 2622, vol_range_to: 2837, host: 'basket-17.wbcontent.net' },
  { vol_range_from: 2838, vol_range_to: 3053, host: 'basket-18.wbcontent.net' },
  { vol_range_from: 3054, vol_range_to: 3269, host: 'basket-19.wbcontent.net' },
  { vol_range_from: 3270, vol_range_to: 3485, host: 'basket-20.wbcontent.net' },
  { vol_range_from: 3486, vol_range_to: 3701, host: 'basket-21.wbcontent.net' },
  { vol_range_from: 3702, vol_range_to: 3917, host: 'basket-22.wbcontent.net' },
  { vol_range_from: 3918, vol_range_to: 4133, host: 'basket-23.wbcontent.net' },
  { vol_range_from: 4134, vol_range_to: 4349, host: 'basket-24.wbcontent.net' },
  { vol_range_from: 4350, vol_range_to: 4565, host: 'basket-25.wbcontent.net' },
  { vol_range_from: 4566, vol_range_to: 4877, host: 'basket-26.wbcontent.net' },
  { vol_range_from: 4878, vol_range_to: 5189, host: 'basket-27.wbcontent.net' },
  { vol_range_from: 5190, vol_range_to: 5501, host: 'basket-28.wbcontent.net' },
  { vol_range_from: 5502, vol_range_to: 5813, host: 'basket-29.wbcontent.net' },
  { vol_range_from: 5814, vol_range_to: 6125, host: 'basket-30.wbcontent.net' },
  { vol_range_from: 6126, vol_range_to: 6437, host: 'basket-31.wbcontent.net' },
  { vol_range_from: 6438, vol_range_to: 6749, host: 'basket-32.wbcontent.net' },
  { vol_range_from: 6750, vol_range_to: 7061, host: 'basket-33.wbcontent.net' },
  { vol_range_from: 7062, vol_range_to: 7373, host: 'basket-34.wbcontent.net' },
  { vol_range_from: 7374, vol_range_to: 7685, host: 'basket-35.wbcontent.net' },
  { vol_range_from: 7686, vol_range_to: 7997, host: 'basket-36.wbcontent.net' },
  { vol_range_from: 7998, vol_range_to: 8309, host: 'basket-37.wbcontent.net' },
  { vol_range_from: 8310, vol_range_to: 8741, host: 'basket-38.wbcontent.net' },
  { vol_range_from: 8742, vol_range_to: 9173, host: 'basket-39.wbcontent.net' },
  { vol_range_from: 9174, vol_range_to: 9605, host: 'basket-40.wbcontent.net' },
  { vol_range_from: 9606, vol_range_to: 10373, host: 'basket-41.wbcontent.net' },
  { vol_range_from: 10374, vol_range_to: 11141, host: 'basket-42.wbcontent.net' },
  { vol_range_from: 11142, vol_range_to: 11909, host: 'basket-43.wbcontent.net' },
  { vol_range_from: 11910, vol_range_to: 12677, host: 'basket-44.wbcontent.net' },
  { vol_range_from: 12678, vol_range_to: 13445, host: 'basket-45.wbcontent.net' },
  { vol_range_from: 13446, vol_range_to: 14213, host: 'basket-46.wbcontent.net' },
  { vol_range_from: 14214, vol_range_to: 14981, host: 'basket-47.wbcontent.net' },
  { vol_range_from: 14982, vol_range_to: 15749, host: 'basket-48.wbcontent.net' },
  { vol_range_from: 15750, vol_range_to: 16517, host: 'basket-49.wbcontent.net' },
  { vol_range_from: 16518, vol_range_to: 17285, host: 'basket-50.wbcontent.net' },
  { vol_range_from: 17286, vol_range_to: 18053, host: 'basket-51.wbcontent.net' },
  { vol_range_from: 18054, vol_range_to: 18821, host: 'basket-52.wbcontent.net' },
]

/** Хосты видео: том — `nm % 144`. */
const VIDEO_HOSTS: HostRange[] = [
  { vol_range_from: 0, vol_range_to: 11, host: 'videonme-basket-01.wbcontent.net' },
  { vol_range_from: 12, vol_range_to: 23, host: 'videonme-basket-02.wbcontent.net' },
  { vol_range_from: 24, vol_range_to: 35, host: 'videonme-basket-03.wbcontent.net' },
  { vol_range_from: 36, vol_range_to: 47, host: 'videonme-basket-04.wbcontent.net' },
  { vol_range_from: 48, vol_range_to: 59, host: 'videonme-basket-05.wbcontent.net' },
  { vol_range_from: 60, vol_range_to: 71, host: 'videonme-basket-06.wbcontent.net' },
  { vol_range_from: 72, vol_range_to: 83, host: 'videonme-basket-07.wbcontent.net' },
  { vol_range_from: 84, vol_range_to: 95, host: 'videonme-basket-08.wbcontent.net' },
  { vol_range_from: 96, vol_range_to: 107, host: 'videonme-basket-09.wbcontent.net' },
  { vol_range_from: 108, vol_range_to: 119, host: 'videonme-basket-10.wbcontent.net' },
  { vol_range_from: 120, vol_range_to: 131, host: 'videonme-basket-11.wbcontent.net' },
  { vol_range_from: 132, vol_range_to: 143, host: 'videonme-basket-12.wbcontent.net' },
]

/**
 * Снимок карт маршрутов, снятый с `cdn.wbbasket.ru/api/v3/upstreams` 2026-08-10.
 *
 * Нужен потому, что сам эндпоинт доступен не из любой сети (см. README), а без карты нельзя
 * построить ни одной ссылки — ни на карточку, ни на медиа. Берётся, только если живой запрос
 * не прошёл: снимок протухает, добавят шард — новые артикулы через него не разрешатся.
 */
export const UPSTREAMS_SNAPSHOT: UpstreamsResponse = {
  recommend: {
    mediabasket_route_map: [{ method: 'range', hosts: MEDIA_HOSTS }],
    videonme_route_map: [{ method: 'range', hosts: VIDEO_HOSTS }],
  },
}
