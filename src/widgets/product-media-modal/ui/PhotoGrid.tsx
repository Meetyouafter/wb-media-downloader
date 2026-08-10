import { Box, Checkbox } from '@mui/material'
import { memo } from 'react'
import { CHECKBOX_SX, GRID_SX, IMAGE_SX, TILE_SX } from '../config'

export interface Photo {
  index: number
  previewUrl: string
}

interface PhotoTileProps {
  photo: Photo
  isSelected: boolean
  onToggle: (index: number) => void
}

const PhotoTile = memo(function PhotoTile({ photo, isSelected, onToggle }: PhotoTileProps) {
  const label = `Фотография ${String(photo.index)}`

  return (
    <Box component="label" sx={TILE_SX}>
      <Box
        component="img"
        src={photo.previewUrl}
        alt={label}
        loading="lazy"
        decoding="async"
        sx={IMAGE_SX}
      />
      <Checkbox
        checked={isSelected}
        onChange={() => {
          onToggle(photo.index)
        }}
        disableRipple
        slotProps={{ input: { 'aria-label': label } }}
        sx={CHECKBOX_SX}
      />
    </Box>
  )
})

interface PhotoGridProps {
  photos: Photo[]
  selected: ReadonlySet<number>
  onToggle: (index: number) => void
}

export function PhotoGrid({ photos, selected, onToggle }: PhotoGridProps) {
  return (
    <Box sx={GRID_SX}>
      {photos.map((photo) => (
        <PhotoTile
          key={photo.index}
          photo={photo}
          isSelected={selected.has(photo.index)}
          onToggle={onToggle}
        />
      ))}
    </Box>
  )
}
