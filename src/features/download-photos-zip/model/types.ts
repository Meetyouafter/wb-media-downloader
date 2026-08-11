import type { Size } from '@shared/cdn'

export interface DownloadPhotosVariables {
  nm: number
  /** Номера выбранных фотографий — не индексы в массиве, а номера файлов на CDN. */
  indexes: readonly number[]
  size: Size
}
