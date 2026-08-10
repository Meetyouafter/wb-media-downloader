import type { SxProps, Theme } from '@mui/material'

export const GRID_SX = {
  display: 'grid',
  gap: 1,
  gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
} satisfies SxProps<Theme>

export const TILE_SX = {
  position: 'relative',
  display: 'block',
  cursor: 'pointer',
} satisfies SxProps<Theme>

export const IMAGE_SX = {
  display: 'block',
  width: '100%',
  aspectRatio: '3 / 4',
  objectFit: 'cover',
  borderRadius: 1,
} satisfies SxProps<Theme>

export const CHECKBOX_SX = {
  position: 'absolute',
  top: '6px',
  left: '6px',
  p: 0,
  bgcolor: 'transparent',
  '&:hover': { bgcolor: 'transparent' },
  color: '#fff',
  filter: 'drop-shadow(0 1px 2px rgb(0 0 0 / 50%))',
} satisfies SxProps<Theme>

export const CONTENT_SX = {
  scrollbarWidth: 'thin',
  scrollbarColor: '#fff transparent',
  '&::-webkit-scrollbar': { width: 6 },
  '&::-webkit-scrollbar-track': { bgcolor: 'transparent' },
  '&::-webkit-scrollbar-thumb': { bgcolor: '#fff', borderRadius: 3 },
} satisfies SxProps<Theme>

export const CLOSE_BUTTON_SX = {
  position: 'absolute',
  top: 8,
  right: 8,
} satisfies SxProps<Theme>

export const TITLE_SX = { position: 'relative', pr: 6 } satisfies SxProps<Theme>

export const NOT_FOUND_SX = { alignItems: 'center', gap: 2, py: 2 } satisfies SxProps<Theme>

export const NOT_FOUND_TEXT_SX = {
  minHeight: 80,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  textAlign: 'center',
} satisfies SxProps<Theme>

export const LOADER_SX = { alignItems: 'center', py: 4 } satisfies SxProps<Theme>

export const ACTIONS_SX = { justifyContent: 'space-between' } satisfies SxProps<Theme>

export const SELECTION_SX = { alignItems: 'center', gap: 1 } satisfies SxProps<Theme>

export const BUTTONS_SX = { gap: 1 } satisfies SxProps<Theme>
