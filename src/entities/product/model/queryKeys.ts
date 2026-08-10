/** Корень всех ключей сущности: по нему разом отменяются запросы при закрытии модалки */
const ROOT = ['product'] as const

export const productKeys = {
  all: ROOT,
  card: (nm: number | null) => [...ROOT, 'card', nm] as const,
  video: (nm: number | null) => [...ROOT, 'video', nm] as const,
}
