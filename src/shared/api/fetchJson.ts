import { fetchOk } from './fetchOk'

export async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetchOk(url, signal)

  return (await response.json()) as T
}
