/**
 * Асинхронный `map` с ограничением параллелизма: в работе одновременно не больше `limit`
 * элементов, результаты выдаются **в исходном порядке**.
 */
export async function* mapWithConcurrency<T, R>(
  items: Iterable<T>,
  limit: number,
  map: (item: T) => Promise<R>,
): AsyncGenerator<R> {
  const source = items[Symbol.iterator]()
  const inFlight: Promise<R>[] = []

  const fill = () => {
    while (inFlight.length < limit) {
      const step = source.next()

      if (step.done) {
        return
      }

      const started = map(step.value)

      started.catch(() => undefined)
      inFlight.push(started)
    }
  }

  fill()

  while (inFlight.length > 0) {
    const head = inFlight.shift()

    if (!head) {
      return
    }

    // Голова вынута из `inFlight`, но до своего разрешения занимает слот — пополняем окно
    // только после неё, иначе в работе оказалось бы `limit + 1` элементов. Пополняем до `yield`,
    // а не после: иначе на каждой выдаче параллелизм проседал бы на единицу.
    const value = await head

    fill()

    yield value
  }
}
