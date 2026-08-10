import { Button, CircularProgress } from '@mui/material'
import type { DownloadProgress } from '@shared/lib'

interface CancelDownloadButtonProps {
  progress: DownloadProgress | null
  onCancel: () => void
}

export function CancelDownloadButton({ progress, onCancel }: CancelDownloadButtonProps) {
  return (
    <Button variant="contained" onClick={onCancel} startIcon={<ProgressIcon progress={progress} />}>
      Отменить загрузку
    </Button>
  )
}

function ProgressIcon({ progress }: Pick<CancelDownloadButtonProps, 'progress'>) {
  if (!progress || progress.total <= 0) {
    return <CircularProgress size={16} color="inherit" />
  }

  return (
    <CircularProgress
      size={16}
      color="inherit"
      variant="determinate"
      value={(progress.loaded / progress.total) * 100}
    />
  )
}
