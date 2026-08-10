import { fetchOk } from './fetchOk'

/**
 * Тело ответа как байты. В отличие от `fetchBlob`, содержимое нужно разобрать, а не сохранить.
 */
export async function fetchBytes(
  url: string,
  signal?: AbortSignal,
): Promise<Uint8Array<ArrayBuffer>> {
  const response = await fetchOk(url, signal)

  return new Uint8Array(await response.arrayBuffer())
}
