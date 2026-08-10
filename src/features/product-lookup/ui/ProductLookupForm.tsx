import { Button, Stack, TextField } from '@mui/material'
import type { SubmitEvent } from 'react'
import { FORM_SX } from '../config'
import type { UseArticleInputResult } from '../model/useArticleInput'

interface ProductLookupFormProps {
  input: UseArticleInputResult
  onSubmit: (article: number) => void
}

export function ProductLookupForm({ input, onSubmit }: ProductLookupFormProps) {
  const { value, error, change, validate } = input

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()

    const article = validate()

    if (article !== null) {
      onSubmit(article)
    }
  }

  return (
    <Stack
      component="form"
      onSubmit={handleSubmit}
      spacing={2}
      sx={FORM_SX}
    >
      <TextField
        label="Артикул товара"
        placeholder="604174866"
        value={value}
        onChange={(event) => {
          change(event.target.value)
        }}
        error={error !== null}
        helperText={error ?? ' '}
        slotProps={{ htmlInput: { inputMode: 'numeric', autoComplete: 'off' } }}
        fullWidth
      />

      <Button type="submit" variant="contained" size="large">
        Скачать фото и видео
      </Button>
    </Stack>
  )
}
