/**
 * Отдать blob пользователю как файл.
 */
export function saveBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = fileName
  link.rel = 'noopener'

  try {
    link.click()
  } finally {
    URL.revokeObjectURL(url)
  }
}
