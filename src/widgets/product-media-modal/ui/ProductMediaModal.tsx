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
import { ImageSize, useMediaUrls } from '@entities/cdn'
import {
  ProductNotFoundError,
  useCancelProductQueries,
  useProductCard,
  useProductVideo,
} from '@entities/product'
import { useDownloadPhotosZip } from '@features/download-photos-zip'
import { useDownloadVideoMp4 } from '@features/download-video-mp4'
import type { DownloadProgress } from '@shared/lib'
import {
  ACTIONS_SX,
  BUTTONS_SX,
  CLOSE_BUTTON_SX,
  CONTENT_SX,
  LOADER_SX,
  NOT_FOUND_SX,
  NOT_FOUND_TEXT_SX,
  NO_PHOTOS,
  SELECTION_SX,
  TITLE_SX,
} from '../config'
import { usePhotoSelection } from '../model/usePhotoSelection'
import { PhotoGrid } from './PhotoGrid'
import type { Photo } from './PhotoGrid'

function videoButtonLabel(
  quality: string | undefined,
  isPending: boolean,
  progress: DownloadProgress | null,
): string {
  if (progress) {
    return `Скачивание ${String(progress.loaded)}/${String(progress.total)}`
  }

  if (isPending) {
    return 'Читаем плейлист'
  }

  return quality ? `Скачать видео ${quality}` : 'Скачать видео'
}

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
    error: videoError,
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

  const selection = usePhotoSelection(product?.id, product?.photoIndexes ?? NO_PHOTOS)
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

  const isLoading = !cardError && isCardPending
  const isEmpty = !isLoading && !cardError && photos.length === 0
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
          {cardError && <Alert severity="error">{cardError.message}</Alert>}

          {isSnapshot && (
            <Alert severity="warning">
              Карты маршрутов CDN недоступны — адреса собраны из сохранённого снимка и могли
              устареть
            </Alert>
          )}

          {photosDownload.error && (
            <Alert severity="error">
              Не удалось собрать архив: {photosDownload.error.message}
            </Alert>
          )}

          {videoDownload.error && (
            <Alert severity="error">
              Не удалось собрать видео: {videoDownload.error.message}
            </Alert>
          )}

          {videoError && (
            <Alert
              severity="warning"
              action={
                <Button color="inherit" size="small" onClick={handleRetryVideo}>
                  Повторить
                </Button>
              }
            >
              В карточке есть видео, но проверить его не удалось: {videoError.message}
            </Alert>
          )}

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
          <Button
            variant="outlined"
            onClick={handleDownloadVideo}
            disabled={!video || isVideoProbing || videoDownload.isPending}
            startIcon={
              isVideoProbing || videoDownload.isPending ? <CircularProgress size={16} /> : undefined
            }
          >
            {videoButtonLabel(video?.quality, videoDownload.isPending, videoDownload.progress)}
          </Button>
          {videoDownload.isPending && (
            <Button color="inherit" onClick={cancelVideoDownload}>
              Отменить видео
            </Button>
          )}
          {photosDownload.isPending && (
            <Button color="inherit" onClick={cancelPhotosDownload}>
              Отменить фото
            </Button>
          )}
          <Button
            variant="contained"
            onClick={handleDownloadPhotos}
            disabled={selection.selected.size === 0 || photosDownload.isPending}
            startIcon={photosDownload.isPending ? <CircularProgress size={16} /> : undefined}
          >
            {photosDownload.progress
              ? `Скачивание ${String(photosDownload.progress.loaded)}/${String(photosDownload.progress.total)}`
              : 'Скачать фото'}
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  )
}
