/** Статусы, которыми эдж отвечает на сам метод `HEAD`, а не на отсутствие файла. */
const HEAD_NOT_ALLOWED_STATUSES = new Set([403, 405, 501])

/** Проба существования файла вместо запрещённого `HEAD`: один байт вместо всего тела. */
const RANGE_PROBE_HEADERS = { Range: 'bytes=0-0' }

/**
 * Есть ли файл по этому адресу.
 */
export async function urlExists(url: string, signal?: AbortSignal): Promise<boolean> {
  const head = await fetch(url, { method: 'HEAD', signal })

  if (head.ok) {
    return true
  }

  if (!HEAD_NOT_ALLOWED_STATUSES.has(head.status)) {
    return false
  }

  const probe = await fetch(url, { headers: RANGE_PROBE_HEADERS, signal })

  // Тело не нужно: закрываем поток, иначе эдж, проигнорировавший `Range`, дотянет весь файл.
  void probe.body?.cancel()

  // 206 — отдан запрошенный байт, 200 — `Range` проигнорирован, но файл существует.
  return probe.ok
}
