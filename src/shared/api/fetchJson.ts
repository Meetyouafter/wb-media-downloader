/** Ответ пришёл, но со статусом ошибки. Отличаем от сетевого сбоя, чтобы UI мог различить их. */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly url: string,
  ) {
    super(`Запрос ${url} завершился со статусом ${String(status)}`)
    this.name = 'HttpError'
  }
}

/** Обёртка над `fetch`: проверка статуса и разбор JSON. */
export async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal })

  if (!response.ok) {
    throw new HttpError(response.status, url)
  }

  return (await response.json()) as T
}
