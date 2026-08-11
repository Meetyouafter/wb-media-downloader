import { Box, Checkbox } from '@mui/material'
import { memo } from 'react'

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
    <Box component="label" sx={{ position: 'relative', display: 'block', cursor: 'pointer' }}>
      <Box
        component="img"
        src={photo.previewUrl}
        alt={label}
        loading="lazy"
        decoding="async"
        sx={{
          display: 'block',
          width: '100%',
          aspectRatio: '3 / 4',
          objectFit: 'cover',
          borderRadius: 1,
        }}
      />
      <Checkbox
        checked={isSelected}
        onChange={() => {
          onToggle(photo.index)
        }}
        disableRipple
        slotProps={{ input: { 'aria-label': label } }}
        sx={{
          position: 'absolute',
          top: '6px',
          left: '6px',
          p: 0,
          bgcolor: 'transparent',
          '&:hover': { bgcolor: 'transparent' },
          color: '#fff',
          filter: 'drop-shadow(0 1px 2px rgb(0 0 0 / 50%))',
        }}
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
    <Box
      sx={{ display: 'grid', gap: 1, gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))' }}
    >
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
