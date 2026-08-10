import { act, renderHook } from '@testing-library/react'
import { ARTICLE_ERROR_TEXT, useArticleInput } from './useArticleInput'

describe('useArticleInput', () => {
  it('возвращает артикул числом при валидном вводе', () => {
    const { result } = renderHook(() => useArticleInput())

    act(() => {
      result.current.change(' 604174866 ')
    })

    let article: number | null = null
    act(() => {
      article = result.current.validate()
    })

    expect(article).toBe(604174866)
    expect(result.current.error).toBeNull()
  })

  it('различает пустой и нечисловой ввод', () => {
    const { result } = renderHook(() => useArticleInput())

    act(() => {
      result.current.validate()
    })
    expect(result.current.error).toBe(ARTICLE_ERROR_TEXT.empty)

    act(() => {
      result.current.change('abc123')
    })
    act(() => {
      result.current.validate()
    })
    expect(result.current.error).toBe(ARTICLE_ERROR_TEXT.invalid)
  })

  it('гасит ошибку сразу при правке ввода', () => {
    const { result } = renderHook(() => useArticleInput())

    act(() => {
      result.current.validate()
    })
    expect(result.current.error).toBe(ARTICLE_ERROR_TEXT.empty)

    act(() => {
      result.current.change('6')
    })
    expect(result.current.error).toBeNull()
  })

  it('reset очищает значение и ошибку', () => {
    const { result } = renderHook(() => useArticleInput())

    act(() => {
      result.current.change('abc')
    })
    act(() => {
      result.current.validate()
    })

    act(() => {
      result.current.reset()
    })

    expect(result.current.value).toBe('')
    expect(result.current.error).toBeNull()
  })
})
