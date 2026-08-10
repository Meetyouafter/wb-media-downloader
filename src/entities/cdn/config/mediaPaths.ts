/** `vol` фотографии и карточки: артикул делится на сто тысяч. */
export const PHOTO_VOL_DIVISOR = 1e5

/** `part` фотографии и карточки: артикул делится на тысячу. */
export const PHOTO_PART_DIVISOR = 1e3

/** `vol` видео: остаток от деления, а не деление. Ровно область значений карты `videonme`. */
export const VIDEO_VOL_MODULO = 144

/** `part` видео: артикул делится на десять тысяч, а не на тысячу, как у фотографий. */
export const VIDEO_PART_DIVISOR = 1e4

/** Карточка товара лежит рядом с фотографиями, отдельным файлом. */
export const CARD_FILE_PATH = 'info/ru/card.json'

/** Формат, в котором CDN отдаёт фотографии всех размеров. */
export const IMAGE_EXTENSION = 'webp'
