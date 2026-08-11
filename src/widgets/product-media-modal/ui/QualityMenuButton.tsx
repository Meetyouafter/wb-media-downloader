import { Alert, CircularProgress, Menu, MenuItem } from '@mui/material'
import type { QualityMenu } from '../model/useQualityMenu'
import { DownloadButton } from './DownloadButton'

interface QualityOption<T extends string> {
  value: T
  label: string
}

interface QualityMenuButtonProps<T extends string> {
  label: string
  busyLabel?: string
  variant: 'contained' | 'outlined'
  disabled?: boolean
  isBusy?: boolean
  disabledHint?: string
  options: readonly QualityOption<T>[]
  menu: QualityMenu<T>
}

/**
 * Кнопка скачивания, открывающая выбор качества.
 */
export function QualityMenuButton<T extends string>({
  label,
  busyLabel,
  variant,
  disabled = false,
  isBusy = false,
  disabledHint,
  options,
  menu,
}: QualityMenuButtonProps<T>) {
  const unavailableLabel = options.find((option) => option.value === menu.unavailable)?.label

  return (
    <>
      <DownloadButton
        label={label}
        busyLabel={busyLabel}
        variant={variant}
        disabled={disabled}
        isBusy={isBusy}
        disabledHint={disabledHint}
        onStart={menu.open}
      />

      <Menu anchorEl={menu.anchorEl} open={menu.anchorEl !== null} onClose={menu.close}>
        {unavailableLabel !== undefined && (
          <Alert severity="warning" sx={{ mx: 1, mb: 1, maxWidth: 320 }}>
            У этой карточки нет варианта «{unavailableLabel}» — выберите другой
          </Alert>
        )}

        {menu.checkError && (
          <Alert severity="error" sx={{ mx: 1, mb: 1, maxWidth: 320 }}>
            Не удалось проверить: {menu.checkError.message}
          </Alert>
        )}

        {options.map((option) => (
          <MenuItem
            key={option.value}
            sx={{ gap: 2, justifyContent: 'space-between' }}
            disabled={menu.missing.has(option.value) || menu.checking !== null}
            onClick={() => {
              menu.select(option.value)
            }}
          >
            {option.label}
            {menu.checking === option.value && <CircularProgress size={16} />}
          </MenuItem>
        ))}
      </Menu>
    </>
  )
}
