import {
  CARD_FILE_PATH,
  IMAGE_EXTENSION,
  PHOTO_PART_DIVISOR,
  PHOTO_VOL_DIVISOR,
  VIDEO_PART_DIVISOR,
  VIDEO_VOL_MODULO,
} from '../config'
import type { HostRange, ImageSize, VideoQuality } from '../model/types'
import { resolveHost } from './resolveHost'

/** Общий префикс всех адресов: корзина, том, часть, артикул. */
function productDir(host: string, vol: number, part: number, nm: number): string {
  return `https://${host}/vol${String(vol)}/part${String(part)}/${String(nm)}`
}

/** Том и часть фотографий и карточки — они лежат в одной директории на одном хосте. */
function photoLocation(nm: number, ranges: HostRange[]) {
  const vol = Math.floor(nm / PHOTO_VOL_DIVISOR)
  const part = Math.floor(nm / PHOTO_PART_DIVISOR)

  return productDir(resolveHost(ranges, vol), vol, part, nm)
}

interface ProductImageUrlParams {
  nm: number // Артикул товара;
  ranges: HostRange[] // Диапазоны хостов;
  size: ImageSize // Размер изображения;
  index: number // Порядковый номер фотографии, начиная с 1;
}

/**
 * Ссылка на фотографию товара.
 * арифметика тома у фото и видео разная, см. `productVideoUrl`.
 */
export function productImageUrl({ nm, ranges, size, index }: ProductImageUrlParams): string {
  return `${photoLocation(nm, ranges)}/images/${size}/${String(index)}.${IMAGE_EXTENSION}`
}

/**
 * Ссылка на карточку товара, лежащую на CDN рядом с изображениями.
 */
export function productCardUrl(nm: number, ranges: HostRange[]): string {
  return `${photoLocation(nm, ranges)}/${CARD_FILE_PATH}`
}

interface ProductVideoUrlParams {
  nm: number // Артикул товара;
  ranges: HostRange[] // Диапазоны хостов;
  quality: VideoQuality // Качество видео;
  name: string // Имя файла плейлиста внутри директории качества;
}

/**
 * Ссылка на видео товара.
 * Возвращает путь внутри `hls/`: по этой ссылке лежит HLS-плейлист, а не готовый mp4.
 */
export function productVideoUrl({ nm, ranges, quality, name }: ProductVideoUrlParams): string {
  const vol = nm % VIDEO_VOL_MODULO
  const part = Math.floor(nm / VIDEO_PART_DIVISOR)

  return `${productDir(resolveHost(ranges, vol), vol, part, nm)}/hls/${quality}/${name}`
}
