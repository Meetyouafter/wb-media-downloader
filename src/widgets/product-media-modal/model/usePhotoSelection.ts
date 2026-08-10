import { useCallback, useMemo, useState } from 'react'

export interface PhotoSelection {
  selected: ReadonlySet<number>
  toggle: (index: number) => void
  selectAll: () => void
  clear: () => void
  isAllSelected: boolean
}

/**
 * Выбор фотографий в модалке. По умолчанию выбраны все — как требует ТЗ.
 */
export function usePhotoSelection(
  productId: number | undefined,
  photoIndexes: readonly number[] = [],
): PhotoSelection {
  const [selected, setSelected] = useState<ReadonlySet<number>>(() => new Set(photoIndexes))
  const [selectionFor, setSelectionFor] = useState(productId)

  if (productId !== selectionFor) {
    setSelectionFor(productId)
    setSelected(new Set(photoIndexes))
  }

  const toggle = useCallback((index: number) => {
    setSelected((current) => {
      const next = new Set(current)

      if (!next.delete(index)) {
        next.add(index)
      }

      return next
    })
  }, [])

  const selectAll = useCallback(() => {
    setSelected(new Set(photoIndexes))
  }, [photoIndexes])

  const clear = useCallback(() => {
    setSelected(new Set())
  }, [])

  return useMemo(
    () => ({
      selected,
      toggle,
      selectAll,
      clear,
      isAllSelected: photoIndexes.length > 0 && selected.size === photoIndexes.length,
    }),
    [selected, toggle, selectAll, clear, photoIndexes],
  )
}
