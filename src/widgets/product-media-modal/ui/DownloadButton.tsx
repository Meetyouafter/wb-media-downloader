import { Button, CircularProgress } from '@mui/material'
import type { DownloadProgress } from '@shared/lib'

interface DownloadButtonProps {
  label: string
  busyLabel?: string
  cancelLabel: string
  variant: 'contained' | 'outlined'
  disabled?: boolean
  isBusy: boolean
  isDownloading: boolean
  progress: DownloadProgress | null
  onStart: () => void
  onCancel: () => void
}

export function DownloadButton({
  label,
  busyLabel,
  cancelLabel,
  variant,
  disabled = false,
  isBusy,
  isDownloading,
  progress,
  onStart,
  onCancel,
}: DownloadButtonProps) {
  return (
    <>
      {isDownloading && (
        <Button color="inherit" onClick={onCancel}>
          {cancelLabel}
        </Button>
      )}
      <Button
        variant={variant}
        onClick={onStart}
        disabled={disabled || isBusy}
        startIcon={isBusy ? <CircularProgress size={16} /> : undefined}
      >
        {buttonLabel({ label, busyLabel, isBusy, progress })}
      </Button>
    </>
  )
}

function buttonLabel({
  label,
  busyLabel,
  isBusy,
  progress,
}: Pick<DownloadButtonProps, 'label' | 'busyLabel' | 'isBusy' | 'progress'>): string {
  if (progress) {
    return `Скачивание ${String(progress.loaded)}/${String(progress.total)}`
  }

  return isBusy ? (busyLabel ?? label) : label
}
