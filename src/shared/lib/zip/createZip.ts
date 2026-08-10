import { downloadZip } from 'client-zip'

export interface ZipEntry {
  name: string
  input: Blob
}

/**
 * Собрать архив из потока файлов.
 */
export async function createZip(entries: AsyncIterable<ZipEntry>): Promise<Blob> {
  return await downloadZip(entries).blob()
}
