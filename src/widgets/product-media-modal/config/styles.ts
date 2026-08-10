import type { SxProps, Theme } from '@mui/material'

export const GRID_SX = {
  display: 'grid',
  gap: 1,
  gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
} satisfies SxProps<Theme>

export const TILE_SX = { position: 'relative' } satisfies SxProps<Theme>

export const IMAGE_SX = {
  display: 'block',
  width: '100%',
  aspectRatio: '3 / 4',
  objectFit: 'cover',
  borderRadius: 1,
} satisfies SxProps<Theme>

export const CHECKBOX_SX = {
  position: 'absolute',
  top: 4,
  left: 4,
  bgcolor: 'background.paper',
  '&:hover': { bgcolor: 'background.paper' },
} satisfies SxProps<Theme>

export const LOADER_SX = { alignItems: 'center', py: 4 } satisfies SxProps<Theme>

export const ACTIONS_SX = { justifyContent: 'space-between' } satisfies SxProps<Theme>

export const SELECTION_SX = { alignItems: 'center', gap: 1 } satisfies SxProps<Theme>

export const BUTTONS_SX = { gap: 1 } satisfies SxProps<Theme>
