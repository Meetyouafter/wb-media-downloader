/**
 * Сырой ответ `__internal/u-card/cards/v4/detail`.
 * Описаны только используемые поля
 */
export interface ProductCardDto {
  id: number
  name: string
  brand: string
  pics: number
}

export interface ProductCardResponse {
  products: ProductCardDto[]
}

/**
 * Доменная модель карточки. UI работает только с ней и ничего не знает про формат ответа WB.
 */
export interface Product {
  id: number
  name: string
  brand: string
  photoIndexes: number[]
}
