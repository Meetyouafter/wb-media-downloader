import type { ArticleErrorReason } from '../model/types'

/** Артикул WB — только цифры; всё остальное отбрасываем до запроса. */
export const ARTICLE_PATTERN = /^\d+$/

export const ARTICLE_ERROR_TEXT: Record<ArticleErrorReason, string> = {
  empty: 'Введите артикул товара',
  invalid: 'Артикул состоит только из цифр',
}
