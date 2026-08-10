import { Button, CircularProgress } from '@mui/material'

interface DownloadButtonProps {
  label: string
  /** Чем подписать кнопку, пока идёт подготовка к скачиванию — например, чтение плейлиста. */
  busyLabel?: string
  variant: 'contained' | 'outlined'
  disabled?: boolean
  isBusy?: boolean
  onStart: () => void
}

export function DownloadButton({
  label,
  busyLabel,
  variant,
  disabled = false,
  isBusy = false,
  onStart,
}: DownloadButtonProps) {
  return (
    <Button
      variant={variant}
      onClick={onStart}
      disabled={disabled || isBusy}
      startIcon={isBusy ? <CircularProgress size={16} color="inherit" /> : undefined}
    >
      {isBusy ? (busyLabel ?? label) : label}
    </Button>
  )
}
