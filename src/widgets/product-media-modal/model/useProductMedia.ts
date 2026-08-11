import { useCallback, useMemo } from 'react'
import {
  ProductNotFoundError,
  useCancelProductQueries,
  useCheckPhotoSize,
  useCheckVideoQuality,
  useProductCard,
  useProductVideo,
} from '@entities/product'
import { useDownloadPhotosZip } from '@features/download-photos-zip'
import { useDownloadVideoMp4 } from '@features/download-video-mp4'
import type { VideoQuality } from '@shared/cdn'
import { Size, useMediaUrls } from '@shared/cdn'
import type { DownloadProgress } from '@shared/lib'
import type { Photo } from './types'
import type { PhotoSelection } from './usePhotoSelection'
import { usePhotoSelection } from './usePhotoSelection'
import type { QualityMenu } from './useQualityMenu'
import { useQualityMenu } from './useQualityMenu'

/**
 * Подпись карточки. У карточки без бренда он взят из названия, и повторять его дважды незачем.
 */
function productTitle(brand: string, name: string): string {
  return brand === name ? name : `${brand} — ${name}`
}

interface ProductMediaParams {
  /** Артикул открытой карточки; `null` — модалка закрыта. */
  article: number | null
  onClose: () => void
  onPickAnotherArticle: () => void
}

/** Что показывают предупреждения над сеткой. */
export interface ProductMediaAlerts {
  cardError: Error | null
  isSnapshot: boolean
  photosError: Error | null
  videoError: Error | null
  videoProbeError: Error | null
  onRetryVideo: () => void
}

export interface ProductMedia {
  title: string
  /** Карточки под таким артикулом нет: вместо содержимого показывается только это сообщение. */
  notFoundMessage: string | null
  photos: Photo[]
  selection: PhotoSelection
  alerts: ProductMediaAlerts
  isLoading: boolean
  isEmpty: boolean
  isDownloading: boolean
  downloadProgress: DownloadProgress | null
  /** Видео у карточки нашлось и его качество известно. */
  hasVideo: boolean
  isVideoProbing: boolean
  photoMenu: QualityMenu<Size>
  videoMenu: QualityMenu<VideoQuality>
  close: () => void
  cancelDownload: () => void
  pickAnother: () => void
}

/**
 * Вся начинка модалки медиа: карточка, выбор фотографий, меню качеств и скачивания.
 *
 * `null` — показывать нечего, модалка закрыта.
 */
export function useProductMedia({
  article,
  onClose,
  onPickAnotherArticle,
}: ProductMediaParams): ProductMedia | null {
  const { builders, isSnapshot } = useMediaUrls()
  const { data: product, isPending: isCardPending, error: cardError } = useProductCard(article)
  const {
    data: video,
    isFetching: isVideoProbing,
    error: videoProbeError,
    refetch: refetchVideo,
  } = useProductVideo(article)
  const cancelProductQueries = useCancelProductQueries()

  const photos = useMemo<Photo[]>(() => {
    if (!product) {
      return []
    }

    return product.photoIndexes.map((index) => ({
      index,
      previewUrl: builders.imageUrl(product.id, index, Size.Medium),
    }))
  }, [product, builders])

  const selection = usePhotoSelection(product?.id, product?.photoIndexes)
  const photosDownload = useDownloadPhotosZip()
  const videoDownload = useDownloadVideoMp4()
  const checkPhotoSize = useCheckPhotoSize()
  const checkVideoQuality = useCheckVideoQuality()

  const { cancel: cancelPhotosDownload, start: startPhotosDownload } = photosDownload
  const { cancel: cancelVideoDownload, start: startVideoDownload } = videoDownload

  // Порядок номеров — как на карточке, а не как их отмечали: он же уйдёт в имена в архиве.
  const selectedIndexes = useMemo(
    () => product?.photoIndexes.filter((index) => selection.selected.has(index)) ?? [],
    [product, selection.selected],
  )

  // Размер проверяется на первой отмеченной фотографии: без отметок кнопка всё равно недоступна.
  const checkSize = useCallback(
    async (size: Size) => {
      const [first] = selectedIndexes

      if (!product || first === undefined) {
        return false
      }

      return await checkPhotoSize(product.id, first, size)
    },
    [product, selectedIndexes, checkPhotoSize],
  )

  const downloadPhotos = useCallback(
    (size: Size) => {
      if (product) {
        startPhotosDownload({ nm: product.id, indexes: selectedIndexes, size })
      }
    },
    [product, selectedIndexes, startPhotosDownload],
  )

  const checkQuality = useCallback(
    async (quality: VideoQuality) => {
      if (!product) {
        return false
      }

      return await checkVideoQuality(product.id, quality)
    },
    [product, checkVideoQuality],
  )

  const downloadVideo = useCallback(
    (quality: VideoQuality) => {
      if (product) {
        startVideoDownload({ nm: product.id, quality })
      }
    },
    [product, startVideoDownload],
  )

  const photoMenu = useQualityMenu({
    productId: product?.id,
    check: checkSize,
    onPick: downloadPhotos,
  })

  const videoMenu = useQualityMenu({
    productId: product?.id,
    check: checkQuality,
    onPick: downloadVideo,
  })

  const close = useCallback(() => {
    cancelPhotosDownload()
    cancelVideoDownload()
    cancelProductQueries()
    onClose()
  }, [cancelPhotosDownload, cancelVideoDownload, cancelProductQueries, onClose])

  const cancelDownload = useCallback(() => {
    cancelPhotosDownload()
    cancelVideoDownload()
  }, [cancelPhotosDownload, cancelVideoDownload])

  const retryVideo = useCallback(() => {
    void refetchVideo()
  }, [refetchVideo])

  const pickAnother = useCallback(() => {
    cancelProductQueries()
    onPickAnotherArticle()
  }, [cancelProductQueries, onPickAnotherArticle])

  if (article === null) {
    return null
  }

  const isLoading = !cardError && isCardPending

  return {
    title: product
      ? productTitle(product.brand, product.name)
      : `Медиа карточки ${String(article)}`,
    notFoundMessage: cardError instanceof ProductNotFoundError ? cardError.message : null,
    photos,
    selection,
    alerts: {
      cardError,
      isSnapshot,
      photosError: photosDownload.error,
      videoError: videoDownload.error,
      videoProbeError,
      onRetryVideo: retryVideo,
    },
    isLoading,
    isEmpty: !isLoading && !cardError && photos.length === 0,
    isDownloading: photosDownload.isPending || videoDownload.isPending,
    downloadProgress: photosDownload.isPending ? photosDownload.progress : videoDownload.progress,
    hasVideo: Boolean(video),
    isVideoProbing,
    photoMenu,
    videoMenu,
    close,
    cancelDownload,
    pickAnother,
  }
}
