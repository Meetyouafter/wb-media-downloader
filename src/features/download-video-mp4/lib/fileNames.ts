import type { VideoQuality } from '@shared/cdn'

/** Качество в имени — чтобы два файла одной карточки не перетёрли друг друга. */
export function videoFileName(nm: number, quality: VideoQuality): string {
  return `${String(nm)}_video_${quality}.mp4`
}
