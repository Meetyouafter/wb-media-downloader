import type { MouseEvent } from 'react'
import { useCallback, useRef, useState } from 'react'

export interface QualityMenu<T extends string> {
  anchorEl: HTMLElement | null
  /** Качество, которое сейчас проверяется на CDN: остальные пункты на это время недоступны. */
  checking: T | null
  /** Качества, которых у этой карточки не оказалось. */
  missing: ReadonlySet<T>
  /** Последнее ненайденное качество — о нём говорит уведомление в меню. */
  unavailable: T | null
  /** Проверка не дошла до CDN: это не «качества нет», а «неизвестно». */
  checkError: Error | null
  open: (event: MouseEvent<HTMLElement>) => void
  close: () => void
  select: (value: T) => void
}

interface QualityMenuParams<T extends string> {
  /** Артикул: у другой карточки свой набор качеств, проверки предыдущей не в счёт. */
  productId: number | undefined
  check: (value: T) => Promise<boolean>
  onPick: (value: T) => void
}

/**
 * Меню выбора качества: проверяет выбранное на CDN и отдаёт наружу только то, что там есть.
 */
export function useQualityMenu<T extends string>({
  productId,
  check,
  onPick,
}: QualityMenuParams<T>): QualityMenu<T> {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)
  const [checking, setChecking] = useState<T | null>(null)
  const [missing, setMissing] = useState<ReadonlySet<T>>(() => new Set())
  const [unavailable, setUnavailable] = useState<T | null>(null)
  const [checkError, setCheckError] = useState<Error | null>(null)
  const [menuFor, setMenuFor] = useState(productId)

  // Номер последней проверки: по ответу отменённой скачивание не начинаем.
  const checkNumber = useRef(0)

  if (productId !== menuFor) {
    setMenuFor(productId)
    setMissing(new Set())
    setUnavailable(null)
    setCheckError(null)
  }

  const open = useCallback((event: MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget)
  }, [])

  const close = useCallback(() => {
    checkNumber.current += 1
    setAnchorEl(null)
    setChecking(null)
  }, [])

  const select = useCallback(
    (value: T) => {
      const current = (checkNumber.current += 1)

      setUnavailable(null)
      setCheckError(null)
      setChecking(value)

      check(value).then(
        (exists) => {
          if (current !== checkNumber.current) {
            return
          }

          setChecking(null)

          if (!exists) {
            setMissing((known) => new Set(known).add(value))
            setUnavailable(value)

            return
          }

          setAnchorEl(null)
          onPick(value)
        },
        (error: unknown) => {
          if (current !== checkNumber.current) {
            return
          }

          setChecking(null)
          setCheckError(error instanceof Error ? error : new Error(String(error)))
        },
      )
    },
    [check, onPick],
  )

  return { anchorEl, checking, missing, unavailable, checkError, open, close, select }
}
