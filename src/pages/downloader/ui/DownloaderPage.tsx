import { Stack, Typography } from '@mui/material'
import { ProductLookupForm } from '@features/product-lookup'

export function DownloaderPage() {
  const handleSubmit = () => {
    // Следующий шаг: открыть модалку с медиа карточки по этому артикулу.
  }

  return (
    <Stack
      component="main"
      spacing={4}
      sx={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        p: 2,
      }}
    >
      <Typography variant="h4" component="h1" sx={{ textAlign: 'center' }}>
        Медиа с карточки Wildberries
      </Typography>

      <ProductLookupForm onSubmit={handleSubmit} />
    </Stack>
  )
}
