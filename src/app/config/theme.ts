import { createTheme } from '@mui/material'

/** Тема приложения: внешний вид по ТЗ не важен, поэтому здесь только читаемость текста. */
export const theme = createTheme({
  palette: {
    text: {
      primary: '#000',
      secondary: '#000',
    },
  },
  typography: {
    fontFamily: 'Inter, sans-serif',
  },
  components: {
    MuiTypography: {
      styleOverrides: {
        root: { color: '#000' },
      },
    },
  },
})
