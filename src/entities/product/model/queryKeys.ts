export const productKeys = {
  all: ['product'] as const,
  card: (nm: number | null) => ['product', 'card', nm] as const,
  video: (nm: number | null) => ['product', 'video', nm] as const,
}
