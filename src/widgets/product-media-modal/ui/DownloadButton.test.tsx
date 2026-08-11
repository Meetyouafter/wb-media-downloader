import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DownloadButton } from './DownloadButton'

const LABEL = 'Скачать видео'
const HINT = 'У этой карточки нет видео'

function renderButton(props: { disabled?: boolean; disabledHint?: string } = {}) {
  render(
    <DownloadButton label={LABEL} variant="outlined" onStart={() => undefined} {...props} />,
  )

  return screen.getByRole('button', { name: LABEL })
}

describe('DownloadButton', () => {
  it('объясняет на наведение, почему кнопка недоступна', async () => {
    const button = renderButton({ disabled: true, disabledHint: HINT })

    // Наводим на обёртку: сама выключенная кнопка событий мыши не получает.
    await userEvent.hover(button.parentElement ?? button)

    expect(await screen.findByRole('tooltip')).toHaveTextContent(HINT)
  })

  it('не подсказывает ничего, пока кнопка доступна', async () => {
    const button = renderButton({ disabledHint: HINT })

    await userEvent.hover(button)

    expect(screen.queryByRole('tooltip')).toBeNull()
  })
})
