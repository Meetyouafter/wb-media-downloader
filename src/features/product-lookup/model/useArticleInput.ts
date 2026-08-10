import { useState } from 'react'
import type { ArticleErrorReason } from '../lib/parseArticle'
import { parseArticle } from '../lib/parseArticle'

export const ARTICLE_ERROR_TEXT: Record<ArticleErrorReason, string> = {
  empty: 'Введите артикул товара',
  invalid: 'Артикул состоит только из цифр',
}

export interface UseArticleInputResult {
  value: string
  error: string | null
  change: (value: string) => void
  validate: () => number | null
  reset: () => void
}

/**
 * Хранит значение артикула и его валидацию.
 */
export function useArticleInput(): UseArticleInputResult {
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)

  const change = (next: string) => {
    setValue(next)
    setError(null)
  }

  const validate = () => {
    const result = parseArticle(value)

    if (!result.ok) {
      setError(ARTICLE_ERROR_TEXT[result.reason])
      return null
    }

    setError(null)
    return result.article
  }

  const reset = () => {
    setValue('')
    setError(null)
  }

  return { value, error, change, validate, reset }
}
