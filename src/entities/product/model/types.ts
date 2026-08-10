/**
 * Доменная модель карточки. UI работает только с ней и ничего не знает про формат ответа WB.
 */
export interface Product {
  id: number
  name: string
  brand: string
  /** Номера фотографий, начиная с 1: именно ими адресуются файлы на CDN. */
  photoIndexes: number[]
  hasVideo: boolean
}
