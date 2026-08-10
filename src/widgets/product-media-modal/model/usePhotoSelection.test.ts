import { act, renderHook } from '@testing-library/react'
import { usePhotoSelection } from './usePhotoSelection'

const render = (productId: number | undefined, photoIndexes: number[]) =>
  renderHook(({ id, indexes }) => usePhotoSelection(id, indexes), {
    initialProps: { id: productId, indexes: photoIndexes },
  })

describe('usePhotoSelection', () => {
  it('по умолчанию выбирает все фотографии', () => {
    const { result } = render(1, [1, 2, 3])

    expect([...result.current.selected]).toEqual([1, 2, 3])
    expect(result.current.isAllSelected).toBe(true)
  })

  it('снимает и возвращает выбор одной фотографии', () => {
    const { result } = render(1, [1, 2, 3])

    act(() => {
      result.current.toggle(2)
    })
    expect([...result.current.selected]).toEqual([1, 3])
    expect(result.current.isAllSelected).toBe(false)

    act(() => {
      result.current.toggle(2)
    })
    expect(result.current.selected.has(2)).toBe(true)
  })

  it('сбрасывает выбор на все, когда открыли другую карточку', () => {
    const { result, rerender } = render(1, [1, 2, 3])

    act(() => {
      result.current.clear()
    })
    expect(result.current.selected.size).toBe(0)

    rerender({ id: 2, indexes: [1, 2] })

    expect([...result.current.selected]).toEqual([1, 2])
  })

  it('сохраняет выбор, если карточка та же — например, при перезапросе', () => {
    const { result, rerender } = render(1, [1, 2, 3])

    act(() => {
      result.current.toggle(1)
    })

    rerender({ id: 1, indexes: [1, 2, 3] })

    expect([...result.current.selected]).toEqual([2, 3])
  })
})
