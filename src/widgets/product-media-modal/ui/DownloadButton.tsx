import { Button, CircularProgress, Tooltip } from '@mui/material'
import type { MouseEventHandler } from 'react'

interface DownloadButtonProps {
  label: string
  busyLabel?: string
  variant: 'contained' | 'outlined'
  disabled?: boolean
  isBusy?: boolean
  disabledHint?: string
  onStart: MouseEventHandler<HTMLButtonElement>
}

export function DownloadButton({
  label,
  busyLabel,
  variant,
  disabled = false,
  isBusy = false,
  disabledHint,
  onStart,
}: DownloadButtonProps) {
  const button = (
    <Button
      variant={variant}
      onClick={onStart}
      disabled={disabled || isBusy}
      startIcon={isBusy ? <CircularProgress size={16} color="inherit" /> : undefined}
    >
      {isBusy ? (busyLabel ?? label) : label}
    </Button>
  )

  if (!disabled || disabledHint === undefined) {
    return button
  }

  return (
    <Tooltip title={disabledHint}>
      <span>{button}</span>
    </Tooltip>
  )
}
