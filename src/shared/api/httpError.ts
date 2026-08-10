export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly url: string,
  ) {
    super(`Запрос ${url} завершился со статусом ${String(status)}`)
    this.name = 'HttpError'
  }
}
