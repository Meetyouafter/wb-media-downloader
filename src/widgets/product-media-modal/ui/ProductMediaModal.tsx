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
import { SIZE_OPTIONS, VIDEO_QUALITY_OPTIONS } from '../config'
import { useProductMedia } from '../model/useProductMedia'
import { CancelDownloadButton } from './CancelDownloadButton'
import { MediaAlerts } from './MediaAlerts'
import { QualityMenuButton } from './QualityMenuButton'
import { PhotoGrid } from './PhotoGrid'

function videoHint(isSearching: boolean, probeError: Error | null): string | undefined {
  if (isSearching) {
    return undefined
  }

  if (probeError) {
    return 'Видео не удалось проверить'
  }

  return 'У этой карточки нет видео'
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
  const media = useProductMedia({ article, onClose, onPickAnotherArticle })

  if (!media) {
    return null
  }

  const { photos, selection } = media

  if (media.notFoundMessage !== null) {
    return (
      <Dialog open onClose={media.close} fullWidth maxWidth="sm">
        <DialogContent>
          <Stack sx={{ alignItems: 'center', gap: 2, py: 2 }}>
            <Typography
              sx={{
                minHeight: 80,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
              }}
            >
              {media.notFoundMessage}
            </Typography>
            <Button variant="contained" onClick={media.pickAnother}>
              Выбрать другой артикул
            </Button>
          </Stack>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Dialog open onClose={media.close} fullWidth maxWidth="md">
      <DialogTitle sx={{ position: 'relative', pr: 6 }}>
        {media.title}
        <IconButton
          aria-label="Закрыть"
          onClick={media.close}
          sx={{ position: 'absolute', top: 8, right: 8 }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent
        dividers
        sx={{
          scrollbarWidth: 'thin',
          scrollbarColor: '#fff transparent',
          '&::-webkit-scrollbar': { width: 6 },
          '&::-webkit-scrollbar-track': { bgcolor: 'transparent' },
          '&::-webkit-scrollbar-thumb': { bgcolor: '#fff', borderRadius: 3 },
        }}
      >
        <Stack spacing={2}>
          <MediaAlerts {...media.alerts} />

          {media.isLoading && (
            <Stack sx={{ alignItems: 'center', py: 4 }}>
              <CircularProgress />
            </Stack>
          )}

          {media.isEmpty && <Alert severity="info">У этого артикула не нашлось фотографий</Alert>}

          {photos.length > 0 && (
            <PhotoGrid photos={photos} selected={selection.selected} onToggle={selection.toggle} />
          )}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ justifyContent: 'space-between' }}>
        <Stack direction="row" sx={{ alignItems: 'center', gap: 1 }}>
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

        <Stack direction="row" sx={{ gap: 1 }}>
          {media.isDownloading ? (
            <CancelDownloadButton
              progress={media.downloadProgress}
              onCancel={media.cancelDownload}
            />
          ) : (
            <>
              <QualityMenuButton
                variant="outlined"
                label="Скачать видео"
                busyLabel="Ищем видео"
                disabled={!media.hasVideo}
                isBusy={media.isVideoProbing}
                disabledHint={videoHint(
                  media.isLoading || media.isVideoProbing,
                  media.alerts.videoProbeError,
                )}
                options={VIDEO_QUALITY_OPTIONS}
                menu={media.videoMenu}
              />

              <QualityMenuButton
                variant="contained"
                label="Скачать фото"
                disabled={selection.selected.size === 0}
                options={SIZE_OPTIONS}
                menu={media.photoMenu}
              />
            </>
          )}
        </Stack>
      </DialogActions>
    </Dialog>
  )
}
