import { VIDEO_QUALITY_ORDER } from '@entities/product'
import { Size } from '@shared/cdn'

/**
 * Размеры фотографий в меню, от лучшего к худшему
 */
export const SIZE_OPTIONS: readonly { value: Size; label: string }[] = [
  { value: Size.Hq, label: 'Максимальный' },
  { value: Size.Big, label: 'Большой' },
  { value: Size.Large, label: 'Средний' },
  { value: Size.Medium, label: 'Мелкий' },
  { value: Size.Small, label: 'Миниатюра' },
]

/** Качества видео в меню */
export const VIDEO_QUALITY_OPTIONS = VIDEO_QUALITY_ORDER.map((quality) => ({
  value: quality,
  label: quality,
}))
