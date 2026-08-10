import { HttpError } from './httpError'

export async function fetchOk(url: string, signal?: AbortSignal): Promise<Response> {
  const response = await fetch(url, { signal })

  if (!response.ok) {
    throw new HttpError(response.status, url)
  }

  return response
}
