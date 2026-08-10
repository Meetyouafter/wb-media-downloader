/**
 * Отмена пользователем, а не сбой: `fetch` по прерванному `AbortSignal` отклоняется
 * `DOMException` с именем `AbortError`. Такую ошибку не показывают — пользователь сам её вызвал.
 */
export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}
