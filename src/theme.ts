import { createTheme } from '@mui/material/styles'

export const medicalClipboardTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
    background: {
      default: '#F7E5BB',
      paper: '#fdfbf7',
    },
  },
  typography: {
    fontFamily: '"Courier Prime", monospace',
    h1: {
      fontFamily: '"Patrick Hand", cursive',
      fontSize: '2.5rem',
      fontWeight: 400,
    },
    h2: {
      fontFamily: '"Patrick Hand", cursive',
      fontSize: '2rem',
      fontWeight: 400,
    },
    h3: {
      fontFamily: '"Patrick Hand", cursive',
      fontSize: '1.75rem',
      fontWeight: 400,
    },
    h4: {
      fontFamily: '"Patrick Hand", cursive',
      fontSize: '1.5rem',
      fontWeight: 400,
    },
    h5: {
      fontFamily: '"Patrick Hand", cursive',
      fontSize: '1.25rem',
      fontWeight: 400,
    },
    h6: {
      fontFamily: '"Patrick Hand", cursive',
      fontSize: '1rem',
      fontWeight: 400,
    },
    body1: {
      fontFamily: '"Courier Prime", monospace',
      fontSize: '1rem',
    },
    body2: {
      fontFamily: '"Courier Prime", monospace',
      fontSize: '0.875rem',
    },
    button: {
      fontFamily: '"Courier Prime", monospace',
      fontWeight: 700,
      textTransform: 'none',
    },
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundColor: '#fdfbf7',
        },
      },
    },
    MuiTypography: {
      styleOverrides: {
        root: {
          '&.handwriting': {
            fontFamily: '"Patrick Hand", cursive',
          },
          '&.typewriter': {
            fontFamily: '"Courier Prime", monospace',
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontFamily: '"Courier Prime", monospace',
          '&.stamp': {
            fontFamily: '"Black Ops One", cursive',
            transform: 'rotate(-2deg)',
            opacity: 0.9,
          },
        },
      },
    },
  },
})

