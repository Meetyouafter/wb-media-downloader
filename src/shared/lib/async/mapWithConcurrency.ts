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

    // Пополняем окно до ожидания головы: иначе на каждой выдаче параллелизм проседал бы на единицу.
    fill()

    yield await head
  }
}
