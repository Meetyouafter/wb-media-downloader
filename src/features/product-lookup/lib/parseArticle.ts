import { ARTICLE_PATTERN } from '../config'
import type { ParseArticleResult } from '../model/types'

/**
 * Разбирает пользовательский ввод в артикул товара.
 */
export function parseArticle(value: string): ParseArticleResult {
  const trimmed = value.trim()

  if (trimmed === '') {
    return { ok: false, reason: 'empty' }
  }

  if (!ARTICLE_PATTERN.test(trimmed)) {
    return { ok: false, reason: 'invalid' }
  }

  return { ok: true, article: Number(trimmed) }
}
