import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  Typography,
} from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import { useCallback, useMemo } from 'react'
import {
  ProductNotFoundError,
  useCancelProductQueries,
  useProductCard,
  useProductVideo,
} from '@entities/product'
import { useDownloadPhotosZip } from '@features/download-photos-zip'
import { useDownloadVideoMp4 } from '@features/download-video-mp4'
import { ImageSize, useMediaUrls } from '@shared/cdn'
import {
  ACTIONS_SX,
  BUTTONS_SX,
  CLOSE_BUTTON_SX,
  CONTENT_SX,
  LOADER_SX,
  NOT_FOUND_SX,
  NOT_FOUND_TEXT_SX,
  SELECTION_SX,
  TITLE_SX,
} from '../config'
import { usePhotoSelection } from '../model/usePhotoSelection'
import { CancelDownloadButton } from './CancelDownloadButton'
import { DownloadButton } from './DownloadButton'
import { MediaAlerts } from './MediaAlerts'
import { PhotoGrid } from './PhotoGrid'
import type { Photo } from './PhotoGrid'

interface ProductMediaModalProps {
  /** Артикул открытой карточки; `null` — модалка закрыта. */
  article: number | null
  onClose: () => void
  onPickAnotherArticle: () => void
}

export function ProductMediaModal({
  article,
  onClose,
  onPickAnotherArticle,
}: ProductMediaModalProps) {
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
      previewUrl: builders.imageUrl(product.id, index, ImageSize.Preview),
    }))
  }, [product, builders])

  const selection = usePhotoSelection(product?.id, product?.photoIndexes)
  const photosDownload = useDownloadPhotosZip()
  const videoDownload = useDownloadVideoMp4()

  const { cancel: cancelPhotosDownload, start: startPhotosDownload } = photosDownload
  const { cancel: cancelVideoDownload, start: startVideoDownload } = videoDownload

  const handleClose = useCallback(() => {
    cancelPhotosDownload()
    cancelVideoDownload()
    cancelProductQueries()
    onClose()
  }, [cancelPhotosDownload, cancelVideoDownload, cancelProductQueries, onClose])

  const handleDownloadPhotos = useCallback(() => {
    if (!product) {
      return
    }

    const indexes = product.photoIndexes.filter((index) => selection.selected.has(index))

    startPhotosDownload({ nm: product.id, indexes })
  }, [product, selection.selected, startPhotosDownload])

  const handleDownloadVideo = useCallback(() => {
    if (!product || !video) {
      return
    }

    startVideoDownload({ nm: product.id, playlistUrl: video.playlistUrl })
  }, [product, video, startVideoDownload])

  const handleCancelDownload = useCallback(() => {
    cancelPhotosDownload()
    cancelVideoDownload()
  }, [cancelPhotosDownload, cancelVideoDownload])

  const handleRetryVideo = useCallback(() => {
    void refetchVideo()
  }, [refetchVideo])

  const handlePickAnother = useCallback(() => {
    cancelProductQueries()
    onPickAnotherArticle()
  }, [cancelProductQueries, onPickAnotherArticle])

  if (article === null) {
    return null
  }

  const notFound = cardError instanceof ProductNotFoundError ? cardError : null

  if (notFound) {
    return (
      <Dialog open onClose={handleClose} fullWidth maxWidth="sm">
        <DialogContent>
          <Stack sx={NOT_FOUND_SX}>
            <Typography sx={NOT_FOUND_TEXT_SX}>{notFound.message}</Typography>
            <Button variant="contained" onClick={handlePickAnother}>
              Выбрать другой артикул
            </Button>
          </Stack>
        </DialogContent>
      </Dialog>
    )
  }

  const isLoading = !cardError && isCardPending
  const isEmpty = !isLoading && !cardError && photos.length === 0
  const isDownloading = photosDownload.isPending || videoDownload.isPending
  const downloadProgress = photosDownload.isPending
    ? photosDownload.progress
    : videoDownload.progress

  return (
    <Dialog open onClose={handleClose} fullWidth maxWidth="md">
      <DialogTitle sx={TITLE_SX}>
        {product ? `${product.brand} — ${product.name}` : `Медиа карточки ${String(article)}`}
        <IconButton aria-label="Закрыть" onClick={handleClose} sx={CLOSE_BUTTON_SX}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={CONTENT_SX}>
        <Stack spacing={2}>
          <MediaAlerts
            cardError={cardError}
            isSnapshot={isSnapshot}
            photosError={photosDownload.error}
            videoError={videoDownload.error}
            videoProbeError={videoProbeError}
            onRetryVideo={handleRetryVideo}
          />

          {isLoading && (
            <Stack sx={LOADER_SX}>
              <CircularProgress />
            </Stack>
          )}

          {isEmpty && <Alert severity="info">У этого артикула не нашлось фотографий</Alert>}

          {photos.length > 0 && (
            <PhotoGrid photos={photos} selected={selection.selected} onToggle={selection.toggle} />
          )}
        </Stack>
      </DialogContent>

      <DialogActions sx={ACTIONS_SX}>
        <Stack direction="row" sx={SELECTION_SX}>
          <Button
            onClick={selection.isAllSelected ? selection.clear : selection.selectAll}
            disabled={photos.length === 0}
          >
            {selection.isAllSelected ? 'Снять всё' : 'Выбрать всё'}
          </Button>
          <Typography variant="body2" color="text.secondary">
            Выбрано {selection.selected.size} из {photos.length}
          </Typography>
        </Stack>

        <Stack direction="row" sx={BUTTONS_SX}>
          {isDownloading ? (
            <CancelDownloadButton progress={downloadProgress} onCancel={handleCancelDownload} />
          ) : (
            <>
              <DownloadButton
                variant="outlined"
                label={video ? `Скачать видео ${video.quality}` : 'Скачать видео'}
                busyLabel="Читаем фрагменты"
                disabled={!video}
                isBusy={isVideoProbing}
                onStart={handleDownloadVideo}
              />

              <DownloadButton
                variant="contained"
                label="Скачать фото"
                disabled={selection.selected.size === 0}
                onStart={handleDownloadPhotos}
              />
            </>
          )}
        </Stack>
      </DialogActions>
    </Dialog>
  )
}
