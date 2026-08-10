import { fetchOk } from './fetchOk'

export async function fetchBlob(url: string, signal?: AbortSignal): Promise<Blob> {
  const response = await fetchOk(url, signal)

  return await response.blob()
}
