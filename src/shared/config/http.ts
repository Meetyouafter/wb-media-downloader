/** Статусы, которыми эдж отвечает на сам метод `HEAD`, а не на отсутствие файла. */
export const HEAD_NOT_ALLOWED_STATUSES = new Set([403, 405, 501])

/** Проба существования файла вместо запрещённого `HEAD`: один байт вместо всего тела. */
export const RANGE_PROBE_HEADERS = { Range: 'bytes=0-0' }
