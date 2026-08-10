import { IMAGE_EXTENSION } from '@entities/cdn'

/** Имя фотографии внутри архива: артикул плюс её номер на карточке. */
export function photoFileName(nm: number, index: number): string {
  return `${String(nm)}_${String(index)}.${IMAGE_EXTENSION}`
}

/** Имя самого архива. */
export function photosZipFileName(nm: number): string {
  return `${String(nm)}_photos.zip`
}
