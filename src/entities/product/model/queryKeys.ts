import type { Size, VideoQuality } from '@shared/cdn'

/** Корень всех ключей сущности: по нему разом отменяются запросы при закрытии модалки */
const ROOT = ['product'] as const

export const productKeys = {
  all: ROOT,
  card: (nm: number | null) => [...ROOT, 'card', nm] as const,
  video: (nm: number | null) => [...ROOT, 'video', nm] as const,
  videoQuality: (nm: number, quality: VideoQuality) => [...ROOT, 'video', nm, quality] as const,
  photoSize: (nm: number, size: Size) => [...ROOT, 'photo', nm, size] as const,
}
