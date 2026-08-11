/**
 * Доменная модель карточки. UI работает только с ней и ничего не знает про формат ответа WB.
 */
export interface Product {
  id: number
  name: string
  /** Бренд, а если в карточке его нет — название: подписывать её чем-то надо. */
  brand: string
  /** Номера фотографий, начиная с 1: именно ими адресуются файлы на CDN. */
  photoIndexes: number[]
  hasVideo: boolean
}
