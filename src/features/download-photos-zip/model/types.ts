export interface DownloadPhotosVariables {
  nm: number
  indexes: readonly number[]
}

export interface DownloadProgress {
  loaded: number
  total: number
}

export interface DownloadPhotosZipResult {
  start: (variables: DownloadPhotosVariables) => void
  cancel: () => void
  isPending: boolean
  progress: DownloadProgress | null
  error: Error | null
}
