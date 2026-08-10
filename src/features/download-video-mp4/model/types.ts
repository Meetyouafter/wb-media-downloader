import type { DownloadProgress } from '@shared/lib'

export interface DownloadVideoVariables {
  nm: number
  playlistUrl: string
}

export interface DownloadVideoMp4Result {
  start: (variables: DownloadVideoVariables) => void
  cancel: () => void
  isPending: boolean
  progress: DownloadProgress | null
  error: Error | null
}
