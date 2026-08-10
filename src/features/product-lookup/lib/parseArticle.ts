const DIGITS_ONLY = /^\d+$/

export type ArticleErrorReason = 'empty' | 'invalid'

export type ParseArticleResult =
  | { ok: true; article: number }
  | { ok: false; reason: ArticleErrorReason }

/**
 * Разбирает пользовательский ввод в артикул товара.
 */
export function parseArticle(value: string): ParseArticleResult {
  const trimmed = value.trim()

  if (trimmed === '') {
    return { ok: false, reason: 'empty' }
  }

  if (!DIGITS_ONLY.test(trimmed)) {
    return { ok: false, reason: 'invalid' }
  }

  return { ok: true, article: Number(trimmed) }
}
