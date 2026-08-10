import type { DownloadProgress } from '@shared/lib'

export interface DownloadPhotosVariables {
  nm: number
  indexes: readonly number[]
}

export interface DownloadPhotosZipResult {
  start: (variables: DownloadPhotosVariables) => void
  cancel: () => void
  isPending: boolean
  progress: DownloadProgress | null
  error: Error | null
}
