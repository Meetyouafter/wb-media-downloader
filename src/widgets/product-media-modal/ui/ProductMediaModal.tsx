import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
} from '@mui/material'
import { useCallback, useMemo } from 'react'
import { ImageSize, useMediaUrls } from '@entities/cdn'
import {
  ProductNotFoundError,
  useCancelProductQueries,
  useProductCard,
  useProductVideo,
} from '@entities/product'
import { ACTIONS_SX, BUTTONS_SX, LOADER_SX, NO_PHOTOS, SELECTION_SX } from '../config'
import { usePhotoSelection } from '../model/usePhotoSelection'
import { PhotoGrid } from './PhotoGrid'
import type { Photo } from './PhotoGrid'

interface ProductMediaModalProps {
  /** Артикул открытой карточки; `null` — модалка закрыта. */
  article: number | null
  onClose: () => void
}

export function ProductMediaModal({ article, onClose }: ProductMediaModalProps) {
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

  const handleClose = useCallback(() => {
    cancelProductQueries()
    onClose()
  }, [cancelProductQueries, onClose])

  const handleRetryVideo = useCallback(() => {
    void refetchVideo()
  }, [refetchVideo])

  const isLoading = article !== null && !cardError && isCardPending
  const isEmpty = !isLoading && !cardError && product !== undefined && photos.length === 0

  return (
    <Dialog open={article !== null} onClose={handleClose} fullWidth maxWidth="md">
      <DialogTitle>
        {product ? `${product.brand} — ${product.name}` : `Медиа карточки ${String(article)}`}
      </DialogTitle>

      <DialogContent dividers>
        <Stack spacing={2}>
          {cardError && (
            <Alert severity={cardError instanceof ProductNotFoundError ? 'info' : 'error'}>
              {cardError.message}
            </Alert>
          )}

          {isSnapshot && (
            <Alert severity="warning">
              Карты маршрутов CDN недоступны — адреса собраны из сохранённого снимка и могли
              устареть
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
            disabled={!video || isVideoProbing}
            startIcon={isVideoProbing ? <CircularProgress size={16} /> : undefined}
          >
            {video ? `Скачать видео ${video.quality}` : 'Скачать видео'}
          </Button>
          <Button variant="contained" disabled={selection.selected.size === 0}>
            Скачать фото
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  )
}
