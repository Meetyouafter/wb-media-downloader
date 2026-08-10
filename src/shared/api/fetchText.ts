import { fetchOk } from './fetchOk'

export async function fetchText(url: string, signal?: AbortSignal): Promise<string> {
  const response = await fetchOk(url, signal)

  return await response.text()
}
