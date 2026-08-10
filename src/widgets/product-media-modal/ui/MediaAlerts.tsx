import { Alert, Button } from '@mui/material'

interface MediaAlertsProps {
  cardError: Error | null
  isSnapshot: boolean
  photosError: Error | null
  videoError: Error | null
  videoProbeError: Error | null
  onRetryVideo: () => void
}

export function MediaAlerts({
  cardError,
  isSnapshot,
  photosError,
  videoError,
  videoProbeError,
  onRetryVideo,
}: MediaAlertsProps) {
  return (
    <>
      {cardError && <Alert severity="error">{cardError.message}</Alert>}

      {isSnapshot && (
        <Alert severity="warning">
          Карты маршрутов CDN недоступны — адреса собраны из сохранённого снимка и могли устареть
        </Alert>
      )}

      {photosError && <Alert severity="error">Не удалось собрать архив: {photosError.message}</Alert>}

      {videoError && <Alert severity="error">Не удалось собрать видео: {videoError.message}</Alert>}

      {videoProbeError && (
        <Alert
          severity="warning"
          action={
            <Button color="inherit" size="small" onClick={onRetryVideo}>
              Повторить
            </Button>
          }
        >
          В карточке есть видео, но проверить его не удалось: {videoProbeError.message}
        </Alert>
      )}
    </>
  )
}
