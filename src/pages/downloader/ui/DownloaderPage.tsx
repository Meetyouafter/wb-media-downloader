import { Stack, Typography } from '@mui/material'
import { useCallback, useState } from 'react'
import { ProductLookupForm, useArticleInput } from '@features/product-lookup'
import { ProductMediaModal } from '@widgets/product-media-modal'

export function DownloaderPage() {
  const [article, setArticle] = useState<number | null>(null)
  const articleInput = useArticleInput()
  const { reset } = articleInput

  const closeModal = useCallback(() => {
    setArticle(null)
  }, [])

  const pickAnotherArticle = useCallback(() => {
    reset()
    setArticle(null)
  }, [reset])

  return (
    <Stack
      component="main"
      spacing={4}
      sx={{ flex: 1, alignItems: 'center', justifyContent: 'center', p: 2 }}
    >
      <Typography variant="h4" component="h1" sx={{ textAlign: 'center' }}>
        Медиа с карточки Wildberries
      </Typography>

      <ProductLookupForm input={articleInput} onSubmit={setArticle} />

      <ProductMediaModal
        article={article}
        onClose={closeModal}
        onPickAnotherArticle={pickAnotherArticle}
      />
    </Stack>
  )
}
