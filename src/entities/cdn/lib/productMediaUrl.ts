import type { HostRange, ImageSize, VideoQuality } from '../model/types'
import { resolveHost } from './resolveHost'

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
  const vol = Math.floor(nm / 1e5)
  const part = Math.floor(nm / 1e3)
  const host = resolveHost(ranges, vol)

  return `https://${host}/vol${String(vol)}/part${String(part)}/${String(nm)}/images/${size}/${String(index)}.webp`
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
  const vol = nm % 144
  const part = Math.floor(nm / 1e4)
  const host = resolveHost(ranges, vol)

  return `https://${host}/vol${String(vol)}/part${String(part)}/${String(nm)}/hls/${quality}/${name}`
}
