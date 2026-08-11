import type { Size } from '@shared/cdn'
import { IMAGE_EXTENSION } from '@shared/cdn'

/** Имя фотографии внутри архива: артикул плюс её номер на карточке. */
export function photoFileName(nm: number, index: number): string {
  return `${String(nm)}_${String(index)}.${IMAGE_EXTENSION}`
}

/** Имя архива. Размер в имени — чтобы два архива одной карточки не перетёрли друг друга. */
export function photosZipFileName(nm: number, size: Size): string {
  return `${String(nm)}_photos_${size}.zip`
}
