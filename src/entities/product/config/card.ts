/** Карточка меняется чаще, чем карты CDN, но не в пределах одного сеанса работы. */
export const CARD_STALE_TIME = 5 * 60 * 1000
/** Сколько раз повторять запрос карточки при сбое сети (несуществующий артикул не повторяем). */
export const CARD_MAX_RETRIES = 2
/** Верхняя граница `photo_count` */
export const MAX_PHOTO_COUNT = 1000
