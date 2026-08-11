import { act, renderHook } from '@testing-library/react'
import type { MouseEvent } from 'react'
import { useQualityMenu } from './useQualityMenu'

type Quality = 'big' | 'small'

interface Props {
  productId: number | undefined
  check: (value: Quality) => Promise<boolean>
  onPick: (value: Quality) => void
}

/** Клик по кнопке скачивания: меню цепляется за неё, поэтому нужен настоящий элемент. */
const click = () =>
  ({ currentTarget: document.createElement('button') }) as unknown as MouseEvent<HTMLElement>

function render(props: Partial<Props> = {}) {
  const full: Props = {
    productId: 1,
    check: () => Promise.resolve(true),
    onPick: jest.fn(),
    ...props,
  }

  const hook = renderHook((current: Props) => useQualityMenu(current), { initialProps: full })

  act(() => {
    hook.result.current.open(click())
  })

  return hook
}

/** Дать проверке качества доехать до состояния хука. */
const flush = () => act(() => Promise.resolve())

const select = async (result: { current: ReturnType<typeof useQualityMenu<Quality>> }) => {
  act(() => {
    result.current.select('big')
  })
  await flush()
}

describe('useQualityMenu', () => {
  it('закрывает меню и отдаёт качество, которое есть на CDN', async () => {
    const onPick = jest.fn()
    const { result } = render({ onPick })

    expect(result.current.anchorEl).not.toBeNull()

    await select(result)

    expect(onPick).toHaveBeenCalledWith('big')
    expect(result.current.anchorEl).toBeNull()
  })

  it('оставляет меню открытым и гасит пункт, если качества нет', async () => {
    const onPick = jest.fn()
    const { result } = render({ check: () => Promise.resolve(false), onPick })

    await select(result)

    expect(onPick).not.toHaveBeenCalled()
    expect(result.current.anchorEl).not.toBeNull()
    expect(result.current.missing.has('big')).toBe(true)
    expect(result.current.unavailable).toBe('big')
  })

  it('различает «качества нет» и «проверить не удалось»', async () => {
    const { result } = render({ check: () => Promise.reject(new Error('сеть')) })

    await select(result)

    expect(result.current.checkError?.message).toBe('сеть')
    expect(result.current.missing.size).toBe(0)
  })

  it('не начинает скачивание, если меню закрыли, пока шла проверка', async () => {
    const onPick = jest.fn()
    const { result } = render({ onPick })

    act(() => {
      result.current.select('big')
      result.current.close()
    })
    await flush()

    expect(onPick).not.toHaveBeenCalled()
  })

  it('забывает проверки предыдущей карточки', async () => {
    const { result, rerender } = render({ check: () => Promise.resolve(false) })

    await select(result)
    expect(result.current.missing.size).toBe(1)

    rerender({ productId: 2, check: () => Promise.resolve(false), onPick: jest.fn() })

    expect(result.current.missing.size).toBe(0)
    expect(result.current.unavailable).toBeNull()
  })
})
