import { mapWithConcurrency } from './mapWithConcurrency'

/** Обещание, которое разрешает тест, а не таймер. */
function deferred<T>() {
  let resolve: (value: T) => void = () => undefined
  let reject: (error: unknown) => void = () => undefined
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })

  return { promise, resolve, reject }
}

async function collect<T>(source: AsyncIterable<T>): Promise<T[]> {
  const items: T[] = []

  for await (const item of source) {
    items.push(item)
  }

  return items
}

describe('mapWithConcurrency', () => {
  it('сохраняет исходный порядок, как бы ни разошлось время ответов', async () => {
    const gates = [deferred<string>(), deferred<string>(), deferred<string>()]

    const collected = collect(mapWithConcurrency([0, 1, 2], 3, (i) => gates[i]?.promise ?? never()))

    // Разрешаем в обратном порядке: второй пришёл первым.
    gates[2]?.resolve('третий')
    gates[0]?.resolve('первый')
    gates[1]?.resolve('второй')

    await expect(collected).resolves.toEqual(['первый', 'второй', 'третий'])
  })

  it('держит в работе не больше limit элементов', async () => {
    let active = 0
    let peak = 0

    await collect(
      mapWithConcurrency(Array.from({ length: 12 }, (_, i) => i), 4, async (item) => {
        active += 1
        peak = Math.max(peak, active)
        await Promise.resolve()
        active -= 1

        return item
      }),
    )

    expect(peak).toBe(4)
  })

  it('не начинает работу, пока результат не забирают', () => {
    const map = jest.fn(() => Promise.resolve(1))

    mapWithConcurrency([1, 2, 3], 2, map)

    expect(map).not.toHaveBeenCalled()
  })

  it('пробрасывает ошибку наверх', async () => {
    const failure = new Error('CDN не отдал файл')

    await expect(
      collect(
        mapWithConcurrency([0, 1, 2], 2, (item) =>
          item === 1 ? Promise.reject(failure) : Promise.resolve(item),
        ),
      ),
    ).rejects.toBe(failure)
  })
})

function never(): Promise<string> {
  return new Promise(() => undefined)
}
