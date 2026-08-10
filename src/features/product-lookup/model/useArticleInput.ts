import { useCallback, useState } from 'react'
import { ARTICLE_ERROR_TEXT } from '../config'
import { parseArticle } from '../lib/parseArticle'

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

  const change = useCallback((next: string) => {
    setValue(next)
    setError(null)
  }, [])

  const validate = useCallback(() => {
    const result = parseArticle(value)

    if (!result.ok) {
      setError(ARTICLE_ERROR_TEXT[result.reason])
      return null
    }

    setError(null)
    return result.article
  }, [value])

  const reset = useCallback(() => {
    setValue('')
    setError(null)
  }, [])

  return { value, error, change, validate, reset }
}
